"use client";

import { useEffect, useRef } from "react";

const LETTERS = ["D", "O", "X", "A"];

// The footer persists across route changes, but its document position changes.
// Observe the word itself so loading images, the consent bar and shorter routes
// cannot put the last letter beyond the maximum scroll position.
export function FooterWordmark() {
  const root = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const frame = root.current!;
    const word = frame.querySelector("p")!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    // One compositor animation keeps every letter on the same baseline,
    // including during a fast jump to the footer on a busy page.
    let rise: Animation | undefined;
    const cancel = () => rise?.cancel();
    const observer = new IntersectionObserver(([entry]) => {
      cancel();
      if (entry.isIntersecting && !reduce.matches) {
        rise = word.animate(
          { transform: ["translateY(72%)", "translateY(0)"] },
          { duration: 800, easing: "cubic-bezier(0.16, 1, 0.3, 1)" },
        );
      }
    });
    observer.observe(frame);
    reduce.addEventListener("change", cancel);
    return () => {
      observer.disconnect();
      reduce.removeEventListener("change", cancel);
      cancel();
    };
  }, []);

  return (
    <div
      ref={root}
      aria-hidden
      className="pointer-events-none relative -mb-[4vw] select-none overflow-hidden"
    >
      {/* Opaque vertical gradient clipped to the glyphs, so the letters cover
          the ring lines while keeping the fade. Its colours are theme tokens
          (globals.css): deep violet on light, near-black violet on dark. */}
      <p className="flex justify-center whitespace-nowrap font-display text-[26vw] font-semibold leading-[0.8] tracking-[-0.04em]">
        {LETTERS.map((letter, i) => (
          <span
            key={i}
            data-letter
            className="inline-block bg-gradient-to-b from-(--wordmark-from) to-(--wordmark-to) bg-clip-text text-transparent"
          >
            {letter}
          </span>
        ))}
      </p>
    </div>
  );
}
