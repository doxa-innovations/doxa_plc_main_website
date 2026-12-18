import { cn } from "@/lib/utils";

/**
 * Dashboard primitives.
 *
 * The bar lists are plain HTML, not a chart library. A horizontal bar chart is
 * a div with a width, and doing it this way keeps the values as real selectable
 * text, keeps it readable when CSS fails, and makes it a table for screen
 * readers rather than an unlabelled canvas.
 */

const BAR = "var(--bright)";

export function Card({
  title,
  subtitle,
  children,
  className,
}: {
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("o-box p-5", className)}>
      {title && (
        <div className="mb-4">
          <h2 className="text-ink">{title}</h2>
          {subtitle && <p className="mt-1 text-[13px] text-ink-muted">{subtitle}</p>}
        </div>
      )}
      {children}
    </section>
  );
}

export interface BarDatum {
  label: string;
  sublabel?: string;
  value: number;
  /** Optional second column, e.g. leads against visits. */
  secondary?: number;
  secondaryLabel?: string;
}

export function BarList({
  data,
  valueLabel,
  emptyMessage = "Nothing recorded yet.",
}: {
  data: BarDatum[];
  valueLabel: string;
  emptyMessage?: string;
}) {
  if (data.length === 0) {
    return <p className="py-6 text-sm text-ink-muted">{emptyMessage}</p>;
  }

  // Scale to the largest bar rather than to the total, so the top row always
  // fills the track and small values stay visible instead of collapsing.
  const max = Math.max(...data.map((d) => d.value), 1);
  const hasSecondary = data.some((d) => d.secondary !== undefined);

  return (
    <table className="w-full table-fixed text-sm">
      <caption className="sr-only">
        {valueLabel} by category
        {hasSecondary ? ", with leads" : ""}
      </caption>
      <thead className="text-xs text-ink-muted text-right">
        <tr>
          <th scope="col" className="text-left font-medium">
            Source
          </th>
          <th scope="col" className="w-16 font-medium">
            {valueLabel}
          </th>
          {hasSecondary && (
            <th scope="col" className="w-14 font-medium">
              Leads
            </th>
          )}
        </tr>
      </thead>
      <tbody>
        {data.map((d) => (
          <tr key={`${d.label}-${d.sublabel ?? ""}`} className="group">
            <td className="py-1.5 pr-3 align-middle">
              <div className="relative">
                {/* The bar sits behind the label so the row stays one line
                    and the text is always legible on top of it. */}
                <div
                  aria-hidden
                  className="absolute inset-y-0 left-0 rounded-r-[4px] opacity-15"
                  style={{
                    width: `${Math.max((d.value / max) * 100, 1.5)}%`,
                    backgroundColor: BAR,
                  }}
                />
                <div className="relative flex min-h-[26px] items-center gap-2 px-2">
                  <span className="truncate text-ink">{d.label}</span>
                  {d.sublabel && (
                    <span className="truncate text-xs text-ink-muted">{d.sublabel}</span>
                  )}
                </div>
              </div>
            </td>
            <td className="w-14 py-1.5 text-right align-middle tabular-nums text-ink">
              {d.value.toLocaleString()}
            </td>
            {hasSecondary && (
              <td className="w-16 py-1.5 pl-3 text-right align-middle tabular-nums text-ink-muted">
                {d.secondary?.toLocaleString() ?? "0"}
              </td>
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
