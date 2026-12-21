"use client";

import Image from "next/image";
import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";

gsap.registerPlugin(useGSAP);

// The cursor clicks, the card slides out of the bag, the cube lifts off its
// socket, etc. Both parts share a camera, lighting and origin in the renders.
const gestures: Record<string, [number, number, number]> = {
  "website-development": [-6, -5, -7],
  "e-commerce": [6, -6, 10],
  "custom-software": [3, -7, 10],
  branding: [-5, 2, -10],
  mobile: [8, -4, -5],
  maintenance: [5, -5, 7],
};

export function ServiceFigure({
  slug,
  width,
  eager = false,
}: {
  slug: string;
  width: number;
  eager?: boolean;
}) {
  const root = useRef<HTMLDivElement>(null);
  const gesture = gestures[slug];
  useGSAP(
    () => {
      const figure = root.current;
      const link = figure?.closest("a");
      if (!link || !figure || !gesture) return;
      const mm = gsap.matchMedia();
      mm.add(
        "(prefers-reduced-motion: no-preference)",
        () => {
          const [x, y, turn] = gesture;
          const direction = Math.sign(turn);
          const motion = gsap.timeline({
            paused: true,
            defaults: { ease: "power3.out", duration: 0.48 },
          });
          motion
            .to("[data-body]", {
              yPercent: -3.5,
              rotationY: direction * 13,
              rotationZ: -direction * 4,
              scale: 1.03,
            })
            .to(
              "[data-detail]",
              { xPercent: x, yPercent: y, z: 28, rotationZ: turn },
              0,
            );

          // A separate parent handles the entrance so it never fights a hover.
          const intro = gsap.from(figure, {
            paused: true,
            immediateRender: false,
            y: 18,
            rotationX: -25,
            rotationY: direction * 24,
            scale: 0.86,
            duration: 0.7,
            ease: "power3.out",
          });
          const observer = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) return;
            observer.disconnect();
            intro.play();
          });
          observer.observe(figure);
          const lift = () => motion.timeScale(1).play();
          const rest = () => motion.timeScale(1.45).reverse();
          function enter(event: PointerEvent) {
            if (event.pointerType !== "touch") lift();
          }
          link.addEventListener("pointerenter", enter);
          link.addEventListener("pointerleave", rest);
          link.addEventListener("focus", lift);
          link.addEventListener("blur", rest);
          return () => {
            observer.disconnect();
            link.removeEventListener("pointerenter", enter);
            link.removeEventListener("pointerleave", rest);
            link.removeEventListener("focus", lift);
            link.removeEventListener("blur", rest);
          };
        },
        root,
      );
      return () => mm.revert();
    },
    { scope: root, dependencies: [gesture], revertOnUpdate: true },
  );

  if (!gesture) return null;
  return (
    <div
      className="pointer-events-none relative aspect-square w-full select-none [perspective:850px]"
      aria-hidden
    >
      <div
        ref={root}
        className="absolute inset-0 [transform-style:preserve-3d]"
      >
        <div
          data-body
          className="absolute inset-0 [transform-style:preserve-3d]"
        >
          {["", "-detail"].map((suffix) => (
            <Image
              key={suffix}
              data-detail={suffix ? "" : undefined}
              src={`/studio/${slug}${suffix}.webp`}
              alt=""
              width={width}
              height={width}
              loading={eager ? "eager" : "lazy"}
              fetchPriority={eager ? "high" : "low"}
              className="absolute inset-0 size-full"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
