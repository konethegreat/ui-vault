# UI Vault

A public, provenance-first index of UI and UX patterns I use across projects. It is a reference library, not a component package. Every entry says where it came from, who made it and what its license allows.

Live site: [konethegreat.github.io/ui-vault](https://konethegreat.github.io/ui-vault/)

Most of the value is in three places: `catalog.json` for tools and agents, `gallery.html` for a quick visual index, and the live site for demos that actually run.

Agents can also read the same catalog from a free hosted [API](#api), a zero-dependency [CLI](#cli) or a read-only [MCP server](#mcp). Every entry ships a copy-paste prompt at `prompt.md`.

## The three tiers

| Tier | What lives here | Can it be redistributed? |
| --- | --- | --- |
| `sources/` | External libraries I draw from: install commands, license, pinned commit, component index. | Links and facts only. No third-party code is hosted. |
| `references/` | Specific designs studied in detail: technique notes, authorship, known defects. | Only when the entry is `permissive` with a verified license, a `files` list and a visible credit. Otherwise metadata only. |
| `library/` | Patterns I authored. MIT licensed. | Yes. |

## Browse

- [index.md](index.md): every entry in tables, grouped by tier.
- [gallery.html](gallery.html): open in a browser for a visual index with filters.
- [catalog.json](catalog.json): machine-readable index, including component names for each upstream library.
- [THIRD_PARTY.md](THIRD_PARTY.md): attribution and license links for every source and reference.
- [Live site](https://konethegreat.github.io/ui-vault/): eighteen running demos, a searchable catalog and the rights policy.

## The site

The site is split into pages instead of one long scroll, so policies and demos can be read on their own.

| Page | What it holds |
| --- | --- |
| `/` | What the vault is, who owns what, and the three ways in. |
| `/demos` | The live components with visible credits. |
| `/catalog` | Searchable entries, upstream component names and live-demo links. |
| `/use` | The API, CLI and MCP surfaces. |
| `/rights` | Ownership, tiers, permissions, attribution and how to report misuse. |
| `/privacy` | What the site and API do and do not collect. |
| `/takedown` | The warning and notice process for third-party work. |

Old `/#demo-*` links redirect to `/demos#demo-*`. Each route has its own title, description and static entry point, so deep links work on GitHub Pages. The policies are written from verified facts: GitHub Pages hosting, Cloudflare request handling, an in-memory rate limit, and no cookies, accounts or analytics.

Work in this repository is documented in three context files:

- [docs/site-architecture.md](docs/site-architecture.md): stack, routes, router rules and data flow.
- [docs/site-policies.md](docs/site-policies.md): verified rights and privacy facts and the editorial rules behind the pages.
- [docs/delivery.md](docs/delivery.md): checks, generated files and the deploy and PR flow.

## Agent access

All three surfaces are free, read-only and need no key or account. The API applies a best-effort limit of about 120 requests per minute per IP. It is a courtesy guard, not a security boundary, and bursts can exceed it.

### API

Base URL: `https://ui-vault-api.erictshivhinda.workers.dev`

| Route | Returns |
| --- | --- |
| `GET /api/health` | Status, generation date and entry counts. |
| `GET /api/entries` | Entries. Filter with `q`, `tier`, `type`, `tag`, `demo` and `limit`. |
| `GET /api/entries/{id}` | One entry with its `prompt_path` and `prompt_url`. |
| `GET /api/entries/{id}/prompt` | The entry's agent prompt as `text/markdown`. |
| `GET /api/components` | Upstream component names. Filter with `q` and `library`. |
| `POST /mcp` | Streamable HTTP MCP endpoint. |

```bash
curl -s "https://ui-vault-api.erictshivhinda.workers.dev/api/entries?tier=reference&q=liquid"
curl -s "https://ui-vault-api.erictshivhinda.workers.dev/api/entries/liquid-sculpture-hero/prompt"
```

Responses carry permissive CORS headers and edge caching. The API never returns third-party source code. It returns provenance, notes and the prompt that follows the entry's rights rules.

### CLI

The CLI runs on Node 20 or newer with no dependencies. It reads the hosted catalog and falls back to the copy published in this repository when the API is unavailable.

```bash
npx github:konethegreat/ui-vault list --demo live
npx github:konethegreat/ui-vault search liquid
npx github:konethegreat/ui-vault show liquid-sculpture-hero
npx github:konethegreat/ui-vault prompt liquid-sculpture-hero
```

Every command accepts `--json`. `prompt` prints markdown only, so it pipes into an agent or a file.

### MCP

Add the server to any MCP client that supports Streamable HTTP:

```json
{
  "mcpServers": {
    "ui-vault": {
      "url": "https://ui-vault-api.erictshivhinda.workers.dev/mcp"
    }
  }
}
```

The server is stateless and exposes four read-only tools: `search_entries`, `get_entry`, `get_setup_prompt` and `search_components`. It speaks protocol `2025-06-18` and keeps compatibility with `2025-03-26` and `2024-11-05`.

### Rights behaviour

The agent surfaces do not loosen the rights rules. Each prompt states what may be copied:

- `own` and `permissive` entries may be copied or installed with the attribution kept.
- `restricted` entries, including React Bits, may be used inside an application but never redistributed as components.
- `unknown`, `noncommercial` and `private-reference` entries are inspiration only. The prompt says "do not copy" and asks for an original implementation.

### Updating the hosted copy

Run `npm run check` to regenerate `catalog.json` and `worker/src/data.json`, then `npm run worker:deploy` to publish them. The site deploy does not touch the Worker; publishing the API is a deliberate separate step.


## Attributions that are not optional

1. Third-party work is credited by name and link in the entry, in `catalog.json` and in `THIRD_PARTY.md`.
2. Code is only hosted when its license permits it. The `published_source` flag, the `demo` rules and the validator enforce this.
3. When adapting a reference into a project, keep the credit line:

   `Adapted from TITLE by AUTHOR (URL), LICENSE.`

4. Original patterns in `library/` are mine and marked MIT. Nothing else is presented as mine.

## Live demo rules

An entry may set `demo: live` only when all of these are true:

- `rights` is `own` or `permissive`.
- `license` is known and not `unknown`.
- `demo_source` points to a real wrapper file in `site/src/demos/`.
- The demo shows the actual component, not a screenshot.

`demo: link` is for work that can be seen elsewhere but not hosted here, and it requires `demo_url`. `demo: none` or an omitted field means no demo.

The site imports generated, byte-for-byte copies of the published source from `references/` and `library/`. It never invents a component or hides a credit.

## What is indexed today

| Library | License | Components | Consumption |
| --- | --- | --- | --- |
| shadcn/ui | MIT | 61 | `npx shadcn@latest add <name>` |
| Magic UI | MIT | 79, plus 177 examples | `npx shadcn@latest add @magicui/<name>` |
| React Bits | MIT + Commons Clause | 223 | `npx shadcn@latest add @react-bits/<Name>-TS-TW` |

React Bits permits use inside apps and products, including commercial ones, but forbids selling or redistributing the components themselves. That is why this repo links to React Bits instead of copying it.

The live site runs eighteen components:

| Component | Author | License | Source |
| --- | --- | --- | --- |
| Liquid Sculpture Hero | Guglielmo Giannattasio | MIT | [21st.dev](https://21st.dev/@gughigug/components/liquid-sculpture-hero) |
| Mascot Portfolio Hero | Kedhareswer Naidu | MIT | [21st.dev](https://21st.dev/@kedhareswer/components/mascot-portfolio-hero) |
| Glassmorphism Folder Cards | Kedhareswer Naidu | MIT | [21st.dev](https://21st.dev/@kedhareswer/components/glass-folder-cards) |
| Nebula Hero | Kone | MIT | Original |
| Rocket Field Hero | Kone | MIT | Original, inspired by the Animated Rocket Shader Hero |
| Depth Zoom Parallax | Kone | MIT | Original, inspired by Efferd |
| Editorial Image Accordion | Kone | MIT | Original, inspired by Le Thanh |
| Button | Kone | MIT | Original |
| Marquee | Magic UI | MIT | [magicui.design](https://magicui.design/docs/components/marquee) |
| Animated Shiny Text | Magic UI | MIT | [magicui.design](https://magicui.design/docs/components/animated-shiny-text) |
| Number Ticker | Magic UI | MIT | [magicui.design](https://magicui.design/docs/components/number-ticker) |
| Dot Pattern | Magic UI | MIT | [magicui.design](https://magicui.design/docs/components/dot-pattern) |
| Station Machine | Kone | MIT | Original, inspired by Evgeny Shilov |
| Portal Carousel | Hyperiux | MPL 2.0 | [21st.dev](https://21st.dev/@hyperiux/components/portal-carousel) |
| Spotlight Glow Card | Kone | MIT | Original, inspired by Hossain Jahed |
| Orbit Scene Card | Kone | MIT | Original, inspired by Serafim |
| Interactive Robot Card | Kone | MIT | Original, inspired by Serafim |
| Animated Hero | Tommy Jepsen | MIT | [21st.dev](https://21st.dev/@tommyjepsen/components/animated-hero) |

21st.dev components are handled one at a time, not as a library. A component runs live here only when its own page records a permissive license and names the author. Mascot Portfolio Hero, Liquid Sculpture Hero and Glassmorphism Folder Cards meet that bar, so all three are vendored unchanged and run in their own frames. Portal Carousel is a Hyperiux Free Core effect under MPL 2.0, so its source is vendored with the license notice and it runs live. Components with unknown or non-commercial terms stay link-only even when they come from the same platform. Circular Navigation Bar by Kaif UI is link-only: its page names the author but records no license, so the entry documents the technique and links to the original.

Spotlight Card by Hossain Jahed is link-only for the same reason: the page records no license. The site runs an original MIT implementation of the idea, Spotlight Glow Card, credited as inspired by, with its own pointer listener per card, scoped CSS and a focus state. No code or assets were taken from the original.

Spline Scene by Serafim is MIT, and its twenty line wrapper is vendored with the notice. Its demo scene is a separate asset with no stated license, so the entry is link-only and the scene is not embedded. The site runs two original three.js scenes inspired by it: Orbit Scene Card, an abstract faceted core, and Interactive Robot Card, a robot whose head and lenses follow the pointer. Neither one uses a Spline runtime, the author's scene or a borrowed character, and three.js loads in its own chunk when either card mounts.

Animated Hero by Tommy Jepsen is MIT, recorded on 21st.dev and first published on twblocks.com. The component is vendored with the edits listed in its entry: the Motion import, the local Button and its `ghost` variant in place of `outline`, the site's `text-foreground` token, a reduced-motion branch that stops the rotation, `aria-hidden` on inactive titles, and responsive container, heading and CTA sizing for 390px. The copy and the spring values are unchanged, and the MIT notice is served at `licenses/animated-hero.txt`.

Zoom Parallax by Efferd and Interactive Image Accordion by Le Thanh are link-only for the same reason: both pages record no license. Their reference entries document the technique and link out. The site runs original MIT implementations of those ideas, credited as inspired by, using generated images. No code, thumbnails or preview assets were taken from either page.

Glassmorphism Folder Cards is the only demo here that is a working object rather than a page section. Its files are real buttons between two panels and the front panel is real backdrop glass. The demo measures its column and caps the folder width, because the component scales its fixed stage instead of reflowing it.

The Animated Rocket Shader Hero remains documented in `references/` without hosted source. Its shader is a Star Nest derivative credited to Matthias Hurrle (@atzedent), the wrapper author is not recorded, and Shadertoy shaders default to CC BY-NC-SA 3.0 unless the author says otherwise. Hosting it would mix a non-commercial, share-alike work into an MIT site, so it is not live. The site runs two original replacements instead: the Rocket Field Hero, drawn on a canvas that launches its own trails, and the Nebula Hero shader. Both keep a visible credit to the inspiration.

The [Interactive 3D Machine](https://agentic-factory-3d.vercel.app) by Evgeny Shilov is `demo: link`. No license was found, so neither its code nor the scene is hosted here. The site runs an original procedural Station Machine instead, built from three.js geometry with its own five stations, and links to the author's deployment. No model, texture or station name was copied.

The live site also includes an agent-access panel where the CLI, API and MCP examples can be copied directly.

## Add an entry

1. Copy `template/entry.md` into a new folder under the right tier, for example `references/my-pattern/entry.md`.
2. Fill in every field. The `id` must match the folder name.
3. Write `prompt.md` beside the entry. It is the agent-facing setup prompt and must name the entry's specific pitfalls.
4. If the entry gets a live demo, add the wrapper under `site/src/demos/` and point `demo_source` at it.
5. Run `npm run check`. It validates provenance, prompt rules, license rules and the catalog build.
6. Commit the entry and the regenerated `catalog.json`, `index.md`, `gallery.html`, `THIRD_PARTY.md` and `worker/src/data.json`.

## Commands

Root, no dependencies:

```bash
npm run validate     # check frontmatter, ids, rights rules, prompts and file references
npm run build        # regenerate catalog.json, index.md, gallery.html, THIRD_PARTY.md
npm run build:worker # regenerate worker/src/data.json
npm run check        # validate, then build the catalog and Worker data
npm run upstream     # rebuild source component indexes from local upstream data
npm run audit        # check every external link in the catalog, docs and site
npm test             # run all unit tests (scripts, worker, CLI and site)
npm run test:scripts # run the build (catalog, worker-data, upstream), determinism and link audit unit tests
npm run test:check   # assert npm run check leaves the committed generated files unchanged
npm run test:worker  # run the MCP and API unit tests
npm run test:cli     # run the CLI unit tests
npm run test:site    # run the site script (sync, copy-routes, verify-dist, bundle, 18-demo motion/mobile) unit tests
npm run worker:dev   # build data, then run the Worker locally
npm run worker:deploy # build data, then deploy the Worker
```

The `generated` date in the built files changes only when their content changes, so rebuilding on a
new day with no entry changes leaves the committed files clean. See [docs/delivery.md](docs/delivery.md).

Site, React 19, Vite 8, Tailwind CSS 4, Motion 15 and TypeScript 7 dependencies:

```bash
cd site
npm install
npm run sync       # sync catalog, prompts, licenses and vendor sources into site/
npm run dev        # sync catalog and sources, then start Vite
npm run build      # sync, typecheck, build to site/dist, copy routes and verify
npm run verify     # verify route entry points, catalog and asset dirs in site/dist
npm test           # run the site script and demo unit tests
npm run preview    # serve the production build
```

Node 20 or newer.

## Refreshing upstream indexes

The component lists are pinned to a commit. To refresh one, download the current list into `_private/upstream/`, update the commit in the matching `sources/<id>/entry.md`, run `npm run upstream`, then `npm run check`. The raw helper files in `_private/` are intentionally not published.

## License

MIT for original work, with a carve-out for third-party material. See [NOTICE.md](NOTICE.md).
