import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { Service } from "@/content/types";
import { ServiceFigure } from "@/components/marketing/ServiceFigure";
import styles from "./Studio.module.css";

export function ServiceGallery({ services }: { services: Service[] }) {
  return (
    <div className={styles.gallery}>
      <h2 className={styles.headline}>What we build</h2>
      <Link className={styles.link} href="/services">
        Explore all services <ArrowRight className="size-4" aria-hidden />
      </Link>
      <ul className={styles.shelf}>
        {services.map(({ slug, name }) => (
          <li key={slug}>
            <Link href={`/services/${slug}`} className={styles.service}>
              <div className={styles.model}>
                <ServiceFigure slug={slug} width={154} />
              </div>
              <h3>
                {name} <ArrowUpRight aria-hidden />
              </h3>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
