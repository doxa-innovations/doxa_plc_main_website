"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import styles from "./Studio.module.css";

gsap.registerPlugin(useGSAP);

const steps = [
  {
    title: "Free discovery call",
    body: "Show us a task you want to improve. We agree on the problem before anyone commits.",
    image: "call",
  },
  {
    title: "Proposal & contract",
    body: "Review the scope, schedule and milestone payments in writing. Both sides sign before work starts.",
    image: "sign",
  },
  {
    title: "Build & review",
    body: "Try the working product every one to two weeks and tell us what needs to change.",
    image: "build",
  },
  {
    title: "Launch & support",
    body: "Approve the release, take over the files and accounts, and get 30 days of bug fixes.",
    image: "launch",
  },
];

export function ProcessOrbit() {
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const previous = useRef(0);

  useGSAP(
    () => {
      const old = previous.current;
      previous.current = active;
      if (
        old === active ||
        matchMedia("(prefers-reduced-motion: reduce)").matches
      )
        return;

      const parts =
        root.current!.querySelectorAll<HTMLElement>("[data-stage-art]");
      const sign = Math.sign(active - old);
      // CSS owns the final visible state. Each selection replaces any unfinished
      // movement, even if the pointer crosses several steps in quick succession.
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.fromTo(
        "[data-track]",
        { rotation: old * 90 },
        { rotation: active * 90, duration: 0.8 },
        0,
      )
        .fromTo(
          parts[old],
          { xPercent: 0, z: 0, rotationY: 0, opacity: 1 },
          {
            xPercent: -sign * 22,
            z: -130,
            rotationY: -sign * 35,
            opacity: 0,
            duration: 0.3,
          },
          0,
        )
        .fromTo(
          parts[active],
          {
            xPercent: sign * 28,
            yPercent: 7,
            z: -100,
            rotationY: sign * 32,
            rotationZ: sign * 9,
            opacity: 0,
          },
          {
            xPercent: 0,
            yPercent: 0,
            z: 0,
            rotationY: 0,
            rotationZ: 0,
            opacity: 1,
            duration: 0.64,
          },
          0.08,
        );
    },
    { scope: root, dependencies: [active], revertOnUpdate: true },
  );

  return (
    <div ref={root} className={styles.process}>
      <h2 className={styles.headline}>A process with no surprises</h2>
      <div className={styles.orbit} aria-hidden>
        <div className={styles.ellipse} />
        <div
          className={styles.track}
          data-track
          style={{ transform: `rotate(${active * 90}deg)` }}
        >
          <span className={styles.satellite} />
        </div>
        {steps.map(({ image }, i) => (
          <div
            className={styles.object}
            data-stage-art={image}
            data-current={active === i}
            key={image}
          >
            <Image
              src={`/studio/${image}.webp`}
              alt=""
              width={780}
              height={780}
              sizes="(max-width: 895px) 184px, 348px"
              fetchPriority="low"
            />
          </div>
        ))}
      </div>
      <ol className={styles.steps}>
        {steps.map(({ title, body }, i) => (
          <li key={title}>
            <button
              type="button"
              className={styles.step}
              aria-pressed={active === i}
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse") setActive(i);
              }}
              onFocus={() => setActive(i)}
              onClick={() => setActive(i)}
            >
              <span className={styles.num}>0{i + 1}</span>
              <span>
                <strong className="block font-display text-xl leading-tight font-semibold">
                  {title}
                </strong>
                <span className="mt-1 block text-pretty text-[.96rem] leading-relaxed text-ink-muted">
                  {body}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ol>
      <Link className={styles.link} href="/how-it-works">
        See the full process <ArrowRight className="size-4" aria-hidden />
      </Link>
    </div>
  );
}
