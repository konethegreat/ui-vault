import { NumberTicker } from "@/vendor/NumberTicker";
import { usePrefersReducedMotion } from "@/hooks/useReveal";

const stats = [
  { value: 354, label: "upstream components indexed", suffix: "" },
  { value: 7, label: "live demos on this page", suffix: "" },
  { value: 3, label: "libraries with pinned commits", suffix: "" },
];

export default function NumberTickerDemo() {
  const reducedMotion = usePrefersReducedMotion();

  return (
    <div className="grid grid-cols-1 divide-y divide-stone-200 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
      {stats.map((stat) => (
        <div key={stat.label} className="px-4 py-7 text-center sm:px-6 sm:py-10">
          <p className="text-3xl font-medium tracking-tight text-stone-900 tabular-nums sm:text-4xl">
            <NumberTicker
              key={`${stat.label}-${reducedMotion ? "reduced" : "motion"}`}
              value={stat.value}
              startValue={reducedMotion ? stat.value : 0}
              className="text-stone-900"
            />
            {stat.suffix}
          </p>
          <p className="mt-2 text-sm text-stone-500">{stat.label}</p>
        </div>
      ))}
    </div>
  );
}
