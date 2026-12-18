import Link from "next/link";
import { TIMEFRAMES, type TimeframeKey } from "@/lib/analytics";

export function TimeframeTabs({ active, basePath }: { active: TimeframeKey; basePath: string }) {
  return (
    <nav className="o-segment" aria-label="Timeframe">
      {(Object.keys(TIMEFRAMES) as TimeframeKey[]).map((key) => (
        <Link
          key={key}
          href={`${basePath}?range=${key}`}
          aria-current={key === active ? "page" : undefined}
        >
          {TIMEFRAMES[key].label}
        </Link>
      ))}
    </nav>
  );
}
