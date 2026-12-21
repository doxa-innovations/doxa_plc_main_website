"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowDown, CheckCircle2 } from "lucide-react";
import { PROCESS_STAGES as stages } from "@/content/process";
import { cn } from "@/lib/utils";
import { stageSnap } from "./stageSnap";

export function ProcessSteps() {
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  // Settle only the space between two chapters. A mandatory snap on the
  // document can pull small wheel movements back to the same stage and also
  // affects the calculator, FAQ and footer. Preserve native scrolling there,
  // and inside any chapter taller than the viewport (phones, text zoom).
  useEffect(() => {
    const copies = Array.from(
      root.current!.querySelectorAll<HTMLElement>(".journey-copy"),
    );
    let origin = window.scrollY;
    function settle() {
      const y = window.scrollY;
      const distance = y - origin;
      origin = y;
      if (!distance || (window.visualViewport?.scale ?? 1) > 1) return;

      const bounds = copies.map((copy) => {
        const rect = copy.getBoundingClientRect();
        const top =
          rect.top - parseFloat(getComputedStyle(copy).scrollMarginTop);
        return { top, bottom: Math.max(top, rect.bottom - window.innerHeight) };
      });
      const top = stageSnap(bounds, distance);
      // "auto" follows the document's smooth/reduced-motion CSS preference.
      if (top) window.scrollBy({ top, behavior: "auto" });
    }
    // Native scrollend also waits for touch release, momentum and smooth
    // anchor jumps. A quiet frame during a gesture isn't a request to snap.
    if ("onscrollend" in document) {
      document.addEventListener("scrollend", settle);
      return () => document.removeEventListener("scrollend", settle);
    }

    let timer: number;
    let touching = false;
    function defer() {
      window.clearTimeout(timer);
      if (!touching) timer = window.setTimeout(settle, 140);
    }
    function touch(event: TouchEvent) {
      touching = event.touches.length > 0;
      defer();
    }
    window.addEventListener("scroll", defer, { passive: true });
    window.addEventListener("touchstart", touch, { passive: true });
    window.addEventListener("touchend", touch);
    window.addEventListener("touchcancel", touch);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", defer);
      window.removeEventListener("touchstart", touch);
      window.removeEventListener("touchend", touch);
      window.removeEventListener("touchcancel", touch);
    };
  }, []);

  // Track the chapter at reading height. Navigation is still ordinary anchors,
  // so dragging the scrollbar, following a deep link and going back all work.
  useEffect(() => {
    const chapters =
      root.current!.querySelectorAll<HTMLElement>("[data-stage]");
    let observer: IntersectionObserver;
    function watch() {
      observer?.disconnect();
      const y = Math.min(
        innerHeight - 1,
        Math.max(168, Math.round(innerHeight * 0.43)),
      );
      // On narrow screens the image is part of the reading flow. On desktop
      // the chapter uses display: contents and only its copy scrolls.
      const sideBySide = getComputedStyle(chapters[0]).display === "contents";
      observer = new IntersectionObserver(
        (entries) => {
          const chapter = entries
            .find((e) => e.isIntersecting)
            ?.target.closest<HTMLElement>("[data-stage]");
          if (chapter) setActive(Number(chapter.dataset.stage));
        },
        { rootMargin: `-${y}px 0px -${innerHeight - y - 1}px 0px` },
      );
      chapters.forEach((el) =>
        observer.observe(sideBySide ? el.querySelector(".journey-copy")! : el),
      );
    }
    watch();
    window.addEventListener("resize", watch);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", watch);
    };
  }, []);

  return (
    <div ref={root} className="journey">
      <div className="journey-rail">
        <nav aria-label="Project stages" className="journey-nav">
          {stages.map((stage, i) => (
            <a
              key={stage.slug}
              href={"#" + stage.slug}
              aria-current={active === i ? "step" : undefined}
              aria-label={
                String(stage.number).padStart(2, "0") + ". " + stage.title
              }
              className="relative grid min-h-11 min-w-0 place-items-center rounded-full text-base font-semibold tabular-nums text-ink-muted hover:text-ink"
            >
              {String(stage.number).padStart(2, "0")}
            </a>
          ))}
        </nav>
      </div>
      {stages.map((stage, i) => {
        const next = stages[i + 1];
        return (
          <div key={stage.slug} data-stage={i} className="journey-chapter">
            <div className="journey-photo" data-current={active === i}>
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[1.4rem] border border-line bg-deep sm:aspect-[16/10] lg:aspect-[4/3]">
                <Image
                  src={stage.image}
                  alt={stage.alt}
                  fill
                  sizes="(max-width:1023px) 96vw, 545px"
                  fetchPriority={i === 0 ? "high" : "low"}
                  loading={i === 0 ? "eager" : "lazy"}
                  className={cn("object-cover", i === 0 && "object-right")}
                />
              </div>
            </div>
            <section id={stage.slug} className="journey-copy">
              <div className="journey-content">
                <p className="flex items-center gap-3 text-sm font-semibold text-brand">
                  <span className="tabular-nums">
                    {String(stage.number).padStart(2, "0")} / 06
                  </span>
                  <span className="h-px w-8 bg-line-strong" aria-hidden />
                  {stage.timing}
                </p>
                <h2 className="mt-3 text-balance font-display text-3xl font-semibold tracking-tight sm:text-[2.55rem] sm:leading-[1.1]">
                  {stage.title}
                </h2>
                <p className="mt-5 leading-7 text-ink-muted">
                  {stage.description}
                </p>
                <h3 className="mt-6 font-semibold">Your part</h3>
                <p className="mt-2 leading-7 text-ink-muted">{stage.action}</p>
                <div className="mt-6 flex items-start gap-3 rounded-2xl border border-line bg-panel p-5">
                  <CheckCircle2
                    aria-hidden
                    className="mt-0.5 size-5 shrink-0 text-brand"
                  />
                  <p className="text-pretty text-[.96rem] leading-6">
                    {stage.outcome}
                  </p>
                </div>
                <a
                  href={next ? "#" + next.slug : "#payments"}
                  className="mt-4 inline-flex min-h-11 items-center gap-2 font-semibold text-brand underline-offset-4 hover:underline"
                >
                  {next
                    ? "Next, " + next.title.toLowerCase()
                    : "See the payment schedule"}{" "}
                  <ArrowDown className="size-4" aria-hidden />
                </a>
              </div>
            </section>
          </div>
        );
      })}
    </div>
  );
}
