import { cache } from "react";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronRight,
} from "lucide-react";
import { GUIDES } from "@/content/service-guides";
import { SITE } from "@/content/site";
import { getProjects, getServices } from "@/lib/content";
import { isEthiopianVisitor } from "@/lib/geo";
import {
  breadcrumbSchema,
  graph,
  itemListSchema,
  serviceSchema,
  WEBSITE_ID,
} from "@/lib/jsonld";
import { buildMetadata, SHARE_SIZE } from "@/lib/metadata";
import { relatedWork, servicePrice } from "@/lib/services";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { ServiceArt } from "@/components/marketing/ServiceArt";
import { JsonLd } from "@/components/seo/JsonLd";
import { Button } from "@/components/ui/button";

type Props = { params: Promise<{ slug: string }> };

// No static params. A build runs without Postgres, and Olympus can hide work at any time.
const readPage = cache(async (slug: string) => {
  const [services, projects] = await Promise.all([
    getServices(),
    getProjects(),
  ]);
  const service = services.find((s) => s.slug === slug);
  if (!service || !Object.hasOwn(GUIDES, slug)) notFound();
  return { service, guide: GUIDES[slug], work: relatedWork(service, projects) };
});

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const { service } = await readPage(slug);
  return buildMetadata({
    path: "/services/" + slug,
    title: service.name,
    description: service.summary,
    ogImage: "/services/" + slug + "/share",
    ogSize: SHARE_SIZE,
    ogAlt: service.name + " at " + SITE.name,
  });
}

export default async function ServicePage({ params }: Props) {
  const { slug } = await params;
  const [{ service, guide, work }, ethiopia] = await Promise.all([
    readPage(slug),
    isEthiopianVisitor(),
  ]);
  const lead = work[0];
  const path = "/services/" + slug;
  const url = SITE.url + path;
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Services", path: "/services" },
    { name: service.name, path },
  ];
  const label = servicePrice(service, ethiopia).label;
  return (
    <>
      <section className="relative overflow-hidden border-b border-line pb-10 pt-28 sm:pt-32 lg:pb-14">
        <Container>
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 text-sm text-ink-muted"
          >
            {crumbs.map((crumb, i) =>
              i === 2 ? (
                <span key={crumb.path} aria-current="page">
                  {crumb.name}
                </span>
              ) : (
                <span
                  className="inline-flex items-center gap-2"
                  key={crumb.path}
                >
                  <Link
                    className="inline-flex min-h-11 items-center hover:text-brand hover:underline"
                    href={crumb.path}
                  >
                    {crumb.name}
                  </Link>
                  <ChevronRight className="size-3.5" aria-hidden />
                </span>
              ),
            )}
          </nav>
          <div className="grid items-center gap-9 py-8 sm:py-12 lg:grid-cols-[1fr_1.05fr] lg:gap-14">
            <div className="ph-rise">
              <h1 className="text-balance font-display text-[clamp(2.65rem,5.6vw,4.7rem)] leading-[1.03] font-semibold tracking-[-0.045em] [overflow-wrap:anywhere]">
                {service.name}
              </h1>
              <p className="mt-5 max-w-lg text-pretty text-lg leading-relaxed text-ink-muted">
                {service.summary}
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2">
                <Button asChild size="lg">
                  <Link href={"/contact?service=" + slug}>
                    Discuss a project <ArrowRight aria-hidden />
                  </Link>
                </Button>
                {lead && (
                  <a
                    href="#examples"
                    className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold hover:underline"
                  >
                    See our work{" "}
                    <ArrowDown aria-hidden className="size-4 text-brand" />
                  </a>
                )}
              </div>
            </div>
            {lead ? (
              <Link
                href={"/works/" + lead.slug}
                className="group block rounded-2xl [perspective:1100px]"
              >
                <div className="overflow-hidden rounded-2xl border border-line-strong bg-panel-strong p-2 shadow-[0_24px_46px_-24px_rgba(66,27,104,.52)] motion-safe:transition-transform motion-safe:duration-500 lg:transform-[rotateY(-9deg)_rotateX(4deg)_rotateZ(2deg)] lg:group-hover:transform-none lg:group-focus-visible:transform-none">
                  <div className="relative aspect-video overflow-hidden rounded-xl bg-deep">
                    <Image
                      src={lead.coverImage}
                      alt={lead.title}
                      fill
                      fetchPriority="high"
                      loading="eager"
                      sizes="(max-width:1023px) 94vw, 540px"
                      className="object-cover object-top"
                    />
                  </div>
                </div>
                <span className="mt-5 flex items-center justify-center gap-2 text-sm font-medium text-ink-muted group-hover:text-brand">
                  {lead.client}
                  <ArrowUpRight aria-hidden className="size-4" />
                </span>
              </Link>
            ) : (
              <div className="aspect-[400/260]">
                <ServiceArt slug={slug} />
              </div>
            )}
          </div>
          <dl className="grid gap-6 border-t border-line pt-8 sm:grid-cols-[1fr_1fr_2fr]">
            {[
              [
                service.billing === "monthly"
                  ? "Monthly rate"
                  : "Starting price",
                label,
              ],
              ["Timeline", service.timeline],
              ["Best for", service.forWhom],
            ].map(([title, value], i) => (
              <div key={title}>
                <dt className="text-sm text-ink-muted">{title}</dt>
                <dd
                  className={
                    i === 2
                      ? "mt-1 text-pretty"
                      : "mt-1 font-display text-xl font-semibold tabular-nums sm:text-2xl"
                  }
                >
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>
      <Section frame={false} grid={false}>
        <div className="grid items-start gap-10 lg:grid-cols-[1fr_1.2fr] lg:gap-20">
          <div className="lg:sticky lg:top-28">
            <p className="mb-4 text-sm font-semibold text-brand">
              Example brief
            </p>
            <h2 className="text-balance font-display text-3xl font-semibold tracking-tight sm:text-4xl lg:text-[2.7rem] lg:leading-[1.1]">
              {guide.question}
            </h2>
            <p className="mt-5 text-pretty text-lg leading-relaxed text-ink-muted">
              {guide.situation}
            </p>
          </div>
          <ol className="space-y-9">
            {guide.decisions.map(([title, body], i) => (
              <li key={title} className="flex items-start gap-4 sm:gap-6">
                <span
                  aria-hidden
                  className="mt-0.5 font-display text-lg font-medium text-brand tabular-nums"
                >
                  0{i + 1}
                </span>
                <div>
                  <h3 className="font-display text-xl font-semibold sm:text-2xl">
                    {title}
                  </h3>
                  <p className="mt-2 leading-7 text-ink-muted">{body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </Section>
      <Section variant="deep" frame={false}>
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-20">
          <div>
            <h2 className="font-display text-3xl font-semibold sm:text-4xl">
              What we deliver
            </h2>
            <p className="mt-4 leading-7 text-ink-muted">
              {service.description}
            </p>
            {service.techStack.length > 0 && (
              <p className="mt-5 text-sm font-medium text-brand">
                {service.techStack.join(", ")}
              </p>
            )}
          </div>
          <div>
            <ul className="space-y-4">
              {service.deliverables.map((s, i) => (
                <li key={i} className="flex items-start gap-3">
                  <Check
                    aria-hidden
                    className="mt-1 size-5 shrink-0 text-brand"
                  />
                  {s}
                </li>
              ))}
            </ul>
            <h3 className="mt-7 border-t border-line pt-6 font-semibold">
              For our first call
            </h3>
            <p className="mt-2 leading-7 text-ink-muted">{guide.prepare}</p>
            <Link
              href="/how-it-works"
              className="mt-3 inline-flex min-h-11 items-center gap-2 font-semibold text-brand hover:underline"
            >
              How we work <ArrowRight aria-hidden className="size-4" />
            </Link>
          </div>
        </div>
      </Section>
      <Section id="examples" frame={false} grid={false}>
        <h2 className="font-display text-3xl font-semibold sm:text-4xl">
          {lead ? "Related work" : "Explore our work"}
        </h2>
        {slug === "maintenance" && lead && work.every((p) => p.ownProduct) && (
          <p className="mt-3 text-ink-muted">
            These are live products we run and maintain ourselves.
          </p>
        )}
        <div className="mt-8 divide-y divide-line">
          {work.map((p) => (
            <Link
              key={p.slug}
              href={"/works/" + p.slug}
              className="group grid items-center gap-5 rounded-sm py-6 sm:grid-cols-[30%_1fr_auto] sm:gap-8"
            >
              <div className="relative aspect-video overflow-hidden rounded-xl border border-line bg-surface-muted">
                <Image
                  src={p.coverImage}
                  fill
                  alt=""
                  sizes="(max-width: 640px) 94vw, 340px"
                  className="object-cover object-top motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105"
                />
              </div>
              <div>
                <h3 className="text-balance font-display text-2xl font-semibold group-hover:text-brand">
                  {p.client}
                </h3>
                <p className="mt-1 font-medium text-brand">{p.title}</p>
                <p className="mt-3 max-w-prose text-pretty leading-7 text-ink-muted">
                  {Object.hasOwn(guide.highlights, p.slug)
                    ? guide.highlights[p.slug]
                    : p.summary}
                </p>
              </div>
              <span className="flex items-center gap-1 text-sm font-semibold">
                <span className="sm:sr-only">Read case study</span>
                <ArrowUpRight aria-hidden className="size-6 text-brand" />
              </span>
            </Link>
          ))}
        </div>
        <Link
          className="mt-5 inline-flex min-h-11 items-center gap-2 font-semibold text-brand hover:underline"
          href="/works"
        >
          All projects <ArrowRight aria-hidden className="size-4" />
        </Link>
      </Section>
      <JsonLd
        schema={graph(
          {
            "@type": "WebPage",
            "@id": url + "#page",
            url,
            name: service.name,
            description: service.summary,
            isPartOf: { "@id": WEBSITE_ID },
            mainEntity: { "@id": url + "#service" },
            breadcrumb: { "@id": url + "#breadcrumbs" },
            image: url + "/share",
          },
          serviceSchema(service, ethiopia, work),
          { ...breadcrumbSchema(crumbs), "@id": url + "#breadcrumbs" },
          ...(work.length
            ? [
                itemListSchema(
                  "Related work",
                  work.map((p) => ({
                    name: p.client,
                    url: SITE.url + "/works/" + p.slug,
                  })),
                ),
              ]
            : []),
        )}
      />
    </>
  );
}
