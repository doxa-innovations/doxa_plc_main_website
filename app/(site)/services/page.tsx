import { Ban } from "lucide-react";
import { buildMetadata } from "@/lib/metadata";
import { servicePrice } from "@/lib/services";
import { getServices } from "@/lib/content";
import { isEthiopianVisitor } from "@/lib/geo";
import { PageHeader } from "@/components/layout/PageHeader";
import { Section } from "@/components/layout/Section";
import { Container } from "@/components/layout/Container";
import { ServiceShowcase } from "@/components/marketing/ServiceShowcase";
import { JsonLd } from "@/components/seo/JsonLd";
import { SITE } from "@/content/site";
import {
  graph,
  serviceSchema,
  itemListSchema,
  breadcrumbSchema,
  WEBSITE_ID,
} from "@/lib/jsonld";

export const metadata = buildMetadata({
  title: "Services",
  description:
    "Compare Doxa’s website, e-commerce, custom software, branding, mobile and maintenance services. Explore examples, timelines and starting prices.",
  path: "/services",
});

export default async function ServicesPage() {
  const [isEthiopia, services] = await Promise.all([
    isEthiopianVisitor(),
    getServices(),
  ]);
  return (
    <>
      <PageHeader
        title="Find the right service for your project"
        lead="Compare starting prices and timelines, then explore a sample brief and the work we’ve delivered."
      />

      <Section
        variant="surface"
        className="pt-10 sm:pt-12 lg:pt-14"
        frame
        grid={false}
      >
        <div>
          {services.map((service, i) => (
            <ServiceShowcase
              key={service.slug}
              service={service}
              first={i === 0}
              price={servicePrice(service, isEthiopia).label}
            />
          ))}
        </div>
      </Section>

      {/* What we don't do */}
      <Section variant="muted" frame>
        <Container className="max-w-3xl">
          {/* Inverted against the violet band: white fill, violet ink. */}
          <div className="flex gap-4 rounded-[1.6rem] border border-line bg-panel p-8">
            <Ban className="mt-1 size-6 shrink-0 text-brand" aria-hidden />
            <div>
              <h2 className="text-lg font-bold text-ink">
                What we don&apos;t do
              </h2>
              <p className="mt-2 text-ink-muted">
                We focus on software and digital products. We don&apos;t offer
                physical printing, event photography, or video production
                services.
              </p>
            </div>
          </div>
        </Container>
      </Section>

      <JsonLd
        schema={graph(
          {
            "@type": "CollectionPage",
            "@id": SITE.url + "/services#page",
            url: SITE.url + "/services",
            name: "Services",
            isPartOf: { "@id": WEBSITE_ID },
            mainEntity: { "@id": SITE.url + "/services#list" },
          },
          {
            ...itemListSchema(
              "Services",
              services.map((s) => ({
                name: s.name,
                url: SITE.url + "/services/" + s.slug,
              })),
            ),
            "@id": SITE.url + "/services#list",
          },
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Services", path: "/services" },
          ]),
          ...services.map((s) => serviceSchema(s, isEthiopia)),
        )}
      />
    </>
  );
}
