import { buildMetadata } from "@/lib/metadata";
import { FAQS } from "@/content/faq";
import { PROCESS_STAGES } from "@/content/process";
import { SITE } from "@/content/site";
import { Section } from "@/components/layout/Section";
import { ProcessSteps } from "@/components/marketing/ProcessSteps";
import { PaymentTimeline } from "@/components/marketing/PaymentTimeline";
import { FaqSection } from "@/components/marketing/FaqSection";
import { JsonLd } from "@/components/seo/JsonLd";
import { graph, itemListSchema } from "@/lib/jsonld";
import { isEthiopianVisitor } from "@/lib/geo";
import "./journey.css";

export const metadata = buildMetadata({
  title: "Our Process and Milestone Payments",
  description:
    "Follow a Doxa project through discovery, proposal, contract, development, handover and support. See what to review and how milestone payments work.",
  path: "/how-it-works",
});

export default async function HowItWorksPage() {
  const ethiopia = await isEthiopianVisitor();
  return (
    <>
      <Section grid={false} frame={false} className="pt-28 sm:pt-32 lg:pt-36">
        <div className="ph-rise mb-12 sm:mb-16">
          <h1 className="max-w-4xl text-balance font-display text-4xl font-semibold tracking-[-.04em] sm:text-5xl lg:text-6xl">
            From the first call to launch and beyond
          </h1>
          <p className="mt-5 max-w-2xl text-pretty text-lg text-ink-muted">
            Follow a project through six stages. See what you review, what we
            deliver and when you pay.
          </p>
        </div>
        <ProcessSteps />
      </Section>
      <Section id="payments" variant="deep">
        <PaymentTimeline currency={ethiopia ? "ETB" : "USD"} />
      </Section>
      <Section frame={false}>
        <div className="mx-auto max-w-3xl">
          <h2 className="mb-8 font-display text-3xl font-semibold sm:text-4xl">
            Your questions, answered
          </h2>
          <FaqSection items={FAQS} />
        </div>
      </Section>
      <JsonLd
        schema={graph(
          itemListSchema(
            "Our process",
            PROCESS_STAGES.map((s) => ({
              name: s.title,
              url: SITE.url + "/how-it-works#" + s.slug,
            })),
          ),
        )}
      />
    </>
  );
}
