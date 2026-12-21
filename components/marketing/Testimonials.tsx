import { Quote, Star } from "lucide-react";
import type { Testimonial } from "@/content/types";

function monthYear(value: string | null) {
  const date = value && new Date(value);
  if (!date || Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-GB", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

function initials(name: string) {
  const words = name.trim().split(/\s+/);
  return (
    words[0].slice(0, 1) + (words.length > 1 ? words.at(-1)!.slice(0, 1) : "")
  ).toUpperCase();
}

// Each quote is readable at the visitor’s pace, including with JavaScript off.
export function Testimonials({
  testimonials,
}: {
  testimonials: Testimonial[];
}) {
  return (
    <div className="flex flex-wrap justify-center gap-5">
      {testimonials.map(({ id, date, name, photo, role, rating, quote }) => (
        <figure
          key={id}
          className="flex min-w-0 max-w-2xl flex-1 basis-96 flex-col rounded-[1.4rem] border border-line bg-panel p-6 [overflow-wrap:anywhere] sm:p-8"
        >
          <div className="flex items-start justify-between gap-3">
            <div
              className="flex gap-1"
              role="img"
              aria-label={`Rated ${rating} out of 5`}
            >
              {Array.from({ length: 5 }, (_, i) => (
                <Star
                  key={i}
                  className={
                    i < rating
                      ? "size-4 fill-pj-secondary text-pj-secondary"
                      : "size-4 text-line-strong"
                  }
                  strokeWidth={1.5}
                  aria-hidden
                />
              ))}
            </div>
            <Quote className="size-5 text-brand/40" aria-hidden />
          </div>
          <blockquote className="mt-5 flex-1 text-pretty leading-relaxed text-ink-muted sm:text-lg">
            &ldquo;{quote}&rdquo;
          </blockquote>
          <figcaption className="mt-6 flex items-center gap-3 border-t border-line pt-5">
            {photo ? (
              <img
                src={photo}
                alt=""
                width={44}
                height={44}
                loading="lazy"
                className="size-11 shrink-0 rounded-full border border-line object-cover"
              />
            ) : (
              <span
                aria-hidden
                className="grid size-11 shrink-0 place-items-center rounded-full border border-line bg-panel-strong text-xs font-semibold text-brand"
              >
                {initials(name)}
              </span>
            )}
            <div className="min-w-0">
              <p className="text-sm font-semibold">{name}</p>
              <p className="text-xs text-ink-muted">
                {[role, monthYear(date)].filter(Boolean).join(" · ")}
              </p>
            </div>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
