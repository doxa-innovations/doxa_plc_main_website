import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowUp } from "lucide-react";
import { Container } from "@/components/layout/Container";
import { PageHeader } from "@/components/layout/PageHeader";
import { longLocation } from "@/lib/content";
import type { SiteConfig } from "@/content/types";

export type PolicySection = {
  id: string;
  title: string;
  paragraphs: ReactNode[];
};

export function PolicyDocument({
  title,
  intro,
  sections,
  site,
}: {
  title: string;
  intro: string;
  sections: PolicySection[];
  site: SiteConfig;
}) {
  const contents = (
    <nav aria-label="On this page">
      <ol className="space-y-1">
        {sections.map((s, i) => (
          <li key={s.id}>
            <a
              href={"#" + s.id}
              className="flex min-h-11 items-baseline gap-3 py-1 text-sm text-ink-muted hover:text-ink hover:underline lg:min-h-7"
            >
              <span aria-hidden className="text-brand tabular-nums">
                {String(i + 1).padStart(2, "0")}
              </span>
              {s.title}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );

  return (
    <>
      <PageHeader title={title} lead={intro} />
      <Container className="grid items-start gap-10 py-12 lg:grid-cols-[17rem_1fr] lg:gap-16 lg:py-20">
        <aside className="hidden max-h-[calc(100dvh-9rem)] overflow-auto p-2 lg:sticky lg:top-28 lg:block">
          <p className="mb-5 font-semibold">On this page</p>
          {contents}
        </aside>
        <details className="rounded-xl border border-line bg-panel px-4 lg:hidden">
          <summary className="cursor-pointer py-3 font-semibold">
            On this page
          </summary>
          {contents}
        </details>
        <div className="max-w-[68ch] min-w-0 [overflow-wrap:anywhere]">
          <p className="mb-8 text-sm text-ink-muted">
            Last revised 21 December 2026
          </p>
          {sections.map((s) => (
            <section id={s.id} key={s.id} className="mb-11">
              <h2 className="font-display text-2xl font-semibold text-ink">
                {s.title}
              </h2>
              {s.paragraphs.map((para, i) => (
                <p
                  key={i}
                  className="mt-4 text-pretty leading-[1.8] text-ink-muted [&_a]:font-medium [&_a]:text-brand [&_a]:underline [&_a]:underline-offset-4"
                >
                  {para}
                </p>
              ))}
            </section>
          ))}
          <section
            id="contact"
            className="rounded-2xl border border-line bg-panel p-6"
          >
            <h2 className="font-display text-xl font-semibold">Contact us</h2>
            <address className="mt-3 leading-7 text-ink-muted not-italic">
              {site.legalName}
              <br />
              {longLocation(site.address)}
              <br />
              <a
                href={"mailto:" + site.email}
                className="inline-flex min-h-11 items-center font-medium text-brand underline underline-offset-4"
              >
                {site.email}
              </a>
            </address>
          </section>
          <div className="mt-7 flex flex-wrap gap-x-6 text-sm font-semibold text-brand [&_a]:inline-flex [&_a]:min-h-11 [&_a]:items-center [&_a]:gap-2 [&_a:hover]:underline">
            <Link href="/legal">Legal & trust</Link>
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
            <a href="#main-content" className="ml-auto">
              Back to top <ArrowUp aria-hidden className="size-4" />
            </a>
          </div>
        </div>
      </Container>
    </>
  );
}
