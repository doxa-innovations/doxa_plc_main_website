import Link from "next/link";
import { ArrowUpRight, Clock, Tag } from "lucide-react";
import type { Service } from "@/content/types";
import { ServiceFigure } from "./ServiceFigure";
import styles from "./ServiceShowcase.module.css";

export function ServiceShowcase({
  service,
  price,
  first,
}: {
  service: Service;
  price: string;
  first: boolean;
}) {
  return (
    <Link
      id={service.slug}
      href={`/services/${service.slug}`}
      className={styles.panel}
    >
      <div className={styles.copy}>
        <div>
          <h2 className="text-balance font-display text-[clamp(1.7rem,3.1vw,2.65rem)] font-semibold leading-[1.08] tracking-[-.035em]">
            {service.name}
          </h2>
          <p className="mt-4 max-w-[45ch] text-pretty leading-relaxed text-ink-muted">
            {service.summary}
          </p>
          <p className="mt-4 max-w-[54ch] text-pretty text-sm leading-relaxed text-ink-muted">
            <span className="mb-0.5 block font-semibold text-ink">
              Best for
            </span>
            {service.forWhom}
          </p>
        </div>
        <div className="order-first flex flex-wrap gap-x-5 gap-y-2 text-sm">
          <span className="inline-flex items-center gap-2 font-semibold tabular-nums">
            <Tag className="size-4 text-brand" aria-hidden />
            {price}
          </span>
          <span className="inline-flex items-center gap-2 text-ink-muted">
            <Clock className="size-4 text-brand" aria-hidden />
            {service.timeline}
          </span>
        </div>
        <span className={styles.action}>
          Explore service
          <ArrowUpRight aria-hidden className="size-5" />
        </span>
      </div>
      <div className={styles.art} aria-hidden>
        <div className={styles.render}>
          <ServiceFigure slug={service.slug} width={280} eager={first} />
        </div>
      </div>
    </Link>
  );
}
