import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import styles from "./HeroShowcase.module.css";

export interface ShowcaseItem {
  slug: string;
  client: string;
  title: string;
  coverImage: string;
}

function position(index: number, count: number) {
  const offset = index > count / 2 ? index - count : index;
  const level = Math.abs(offset);
  const side = Math.sign(offset);
  return {
    "--fan-x": side * [0, 38.4, 72][level] + "%",
    "--fan-y": [0, 22, 42][level] + "px",
    "--fan-rotation": side * [0, 6, 11][level] + "deg",
    "--fan-scale": level ? 0.8 : 1,
    "--fan-opacity": level === 2 ? 0.55 : 1,
    "--fan-order": count - level,
  } as CSSProperties;
}

export function HeroShowcase({
  projects,
  initialIndex = 0,
}: {
  projects: ShowcaseItem[];
  initialIndex?: number;
}) {
  if (!projects.length) return null;
  // The first link is both the centre of the fan and the start of the touch
  // strip. The initial image doesn't change during hydration or on resize.
  const cards = [
    ...projects.slice(initialIndex),
    ...projects.slice(0, initialIndex),
  ];
  return (
    <div className={styles.deck}>
      {cards.map((project, i) => (
        <Link
          key={project.slug}
          href={"/works/" + project.slug}
          prefetch={false}
          className={styles.card}
          style={position(i, cards.length)}
        >
          <div className="overflow-hidden rounded-xl border border-line bg-deep shadow-[0_50px_120px_-40px_rgba(124,60,180,0.9)]">
            <div
              className="flex items-center gap-1.5 border-b border-line bg-panel px-3 py-2.5"
              aria-hidden
            >
              <span className="size-2.5 rounded-full bg-line-strong" />
              <span className="size-2.5 rounded-full bg-line-strong" />
              <span className="size-2.5 rounded-full bg-line-strong" />
            </div>
            <div className="relative aspect-[16/10]">
              <Image
                src={project.coverImage}
                alt={project.client + ", " + project.title}
                fill
                sizes="(max-width: 899px) min(82vw,416px), min(42vw,500px)"
                className="object-cover object-top"
                fetchPriority={i === 0 ? "high" : "low"}
                loading={i === 0 ? "eager" : "lazy"}
              />
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}
