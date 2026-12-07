import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const CATALOG = join(ROOT, "catalog.json");
const ALLOWLIST = join(ROOT, "scripts", "link-allowlist.txt");
const TEXT_FILES = [
  "README.md",
  "AGENTS.md",
  "NOTICE.md",
  "THIRD_PARTY.md",
  "index.md",
  "site/index.html",
];
const SOURCE_DIR = join(ROOT, "site", "src");
const CONCURRENCY = 6;
const TIMEOUT_MS = 10000;

const SKIP_PREFIXES = [
  "mailto:",
  "tel:",
  "javascript:",
  "data:",
  "%BASE_URL%",
  "http://localhost",
  "http://127.0.0.1",
  "https://localhost",
  "https://schema.org",
];

const SKIP_HOSTS = new Set(["localhost", "127.0.0.1"]);

function walk(dir) {
  const files = [];
  for (const name of readdirSync(dir)) {
    if (name === "node_modules" || name === "vendor" || name === "dist") continue;
    const full = join(dir, name);
    if (statSync(full).isDirectory()) files.push(...walk(full));
    else if (/\.(ts|tsx)$/.test(name)) files.push(full);
  }
  return files;
}

export function trimUrl(url) {
  return url.replace(/[.,;:!?]+$/, "").replace(/[*_`]+$/g, "");
}

export function collectFromCatalog(urls, catalogPath = CATALOG) {
  const catalog = JSON.parse(readFileSync(catalogPath, "utf8"));
  for (const entry of catalog.entries || []) {
    for (const key of ["source_url", "license_url", "demo_url", "prompt_url"]) {
      if (entry[key]) urls.add(trimUrl(entry[key]));
    }
  }
  for (const lib of catalog.upstream || []) {
    for (const key of ["source_url", "repo"]) {
      if (lib[key]) urls.add(trimUrl(lib[key]));
    }
  }
}

export function collectFromFiles(
  urls,
  { rootDir = ROOT, textFiles = TEXT_FILES, sourceDir = SOURCE_DIR } = {}
) {
  const files = textFiles.map((name) => join(rootDir, name));
  if (existsSync(sourceDir)) {
    files.push(...walk(sourceDir));
  }
  const pattern = /https?:\/\/[^\s"'`)\]<>]+/g;
  for (const file of files) {
    let text;
    try {
      text = readFileSync(file, "utf8");
    } catch {
      continue;
    }
    for (const match of text.match(pattern) || []) {
      urls.add(trimUrl(match));
    }
  }
}

export function shouldSkip(url) {
  if (SKIP_PREFIXES.some((prefix) => url.startsWith(prefix))) return true;
  try {
    return SKIP_HOSTS.has(new URL(url).hostname);
  } catch {
    return true;
  }
}

export function readAllowlist(allowlistPath = ALLOWLIST) {
  const allowed = new Map();
  let text = "";
  try {
    text = readFileSync(allowlistPath, "utf8");
  } catch {
    return allowed;
  }
  for (const line of text.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const [url, ...reason] = trimmed.split(/\s+/);
    allowed.set(url, reason.join(" ") || "no reason given");
  }
  return allowed;
}

async function request(url, method, fetchImpl = fetch) {
  return fetchImpl(url, {
    method,
    redirect: "follow",
    signal: AbortSignal.timeout(TIMEOUT_MS),
    headers: {
      "user-agent": "Mozilla/5.0 (compatible; ui-vault-link-audit/1.0)",
      accept: "text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8",
    },
  });
}

export function classify(status) {
  if (status >= 200 && status < 300) return "ok";
  if (status >= 300 && status < 400) return "redirect";
  if (status === 404 || status === 410) return "broken";
  return "inconclusive";
}

export async function check(url, fetchImpl = fetch) {
  let status;
  try {
    let res = await request(url, "HEAD", fetchImpl);
    if ([403, 405, 429, 501].includes(res.status)) {
      res = await request(url, "GET", fetchImpl);
    }
    status = res.status;
  } catch (error) {
    return { url, status: 0, verdict: "inconclusive", note: error.name === "TimeoutError" ? "timeout" : "network error" };
  }
  return { url, status, verdict: classify(status) };
}

export async function run(urls, checkFn = check) {
  const queue = [...urls];
  const results = [];
  async function worker() {
    while (queue.length) {
      const url = queue.shift();
      results.push(await checkFn(url));
    }
  }
  await Promise.all(Array.from({ length: CONCURRENCY }, worker));
  return results;
}

function printTable(results) {
  const order = { broken: 0, inconclusive: 1, redirect: 2, ok: 3 };
  results.sort((a, b) => order[a.verdict] - order[b.verdict] || a.url.localeCompare(b.url));
  const rows = results.map((result) => [
    result.allowlisted ? "allowed" : result.verdict,
    String(result.status || "-"),
    result.url,
  ]);
  const headers = ["VERDICT", "CODE", "URL"];
  const widths = headers.map((header, i) =>
    Math.max(header.length, ...rows.map((row) => row[i].length))
  );
  const line = (row) => row.map((cell, i) => cell.padEnd(widths[i])).join("  ").trimEnd();
  console.log(line(headers));
  console.log(widths.map((width) => "-".repeat(width)).join("  "));
  for (const row of rows) console.log(line(row));
}

export function applyAllowlist(results, allowlist) {
  for (const result of results) {
    const reason = allowlist.get(result.url);
    if (reason && result.verdict === "broken") {
      result.allowlisted = true;
      result.note = reason;
    }
  }
  return results;
}

export function summarizeResults(results) {
  const counts = results.reduce((acc, result) => {
    const key = result.allowlisted ? "allowed" : result.verdict;
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});
  const failed = results.filter((result) => result.verdict === "broken" && !result.allowlisted);
  return { counts, failed };
}

export async function auditLinks({
  rootDir = ROOT,
  catalogPath = join(rootDir, "catalog.json"),
  allowlistPath = join(rootDir, "scripts", "link-allowlist.txt"),
  textFiles = TEXT_FILES,
  sourceDir = join(rootDir, "site", "src"),
  fetchImpl = fetch,
  quiet = false,
} = {}) {
  const urls = new Set();
  collectFromCatalog(urls, catalogPath);
  collectFromFiles(urls, { rootDir, textFiles, sourceDir });

  const allowlist = readAllowlist(allowlistPath);
  const targets = [...urls].filter((url) => url.startsWith("http") && !shouldSkip(url));
  if (!quiet) {
    console.log(`Checking ${targets.length} unique URLs with concurrency ${CONCURRENCY}...\n`);
  }

  const results = await run(targets, (url) => check(url, fetchImpl));
  applyAllowlist(results, allowlist);
  if (!quiet) {
    printTable(results);
  }

  const { counts, failed } = summarizeResults(results);
  if (!quiet) {
    console.log(
      `\nSummary: ${Object.entries(counts)
        .map(([key, value]) => `${value} ${key}`)
        .join(", ")}`
    );
    if (failed.length) {
      console.error(`\n${failed.length} broken link${failed.length === 1 ? "" : "s"} need fixing:`);
      for (const result of failed) console.error(`  ${result.status} ${result.url}`);
    }
  }

  return { targets, results, counts, failed, exitCode: failed.length ? 1 : 0 };
}

async function main() {
  const { exitCode } = await auditLinks();
  if (exitCode) {
    process.exitCode = exitCode;
  }
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  main().catch((error) => {
    console.error(`audit failed: ${error.message}`);
    process.exitCode = 1;
  });
}
