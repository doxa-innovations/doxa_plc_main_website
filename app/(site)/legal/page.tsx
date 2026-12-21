import Link from "next/link";
import { buildMetadata } from "@/lib/metadata";
import { PageHeader } from "@/components/layout/PageHeader";
import { Section } from "@/components/layout/Section";
import { LegalDetails } from "@/components/marketing/LegalDetails";
import { Reveal } from "@/components/Reveal";
import { isEthiopianVisitor } from "@/lib/geo";

export const metadata = buildMetadata({
  title: "Legal & Trust",
  description:
    "Doxa Innovations' legal registration, contract process, payment policy, and intellectual-property terms, all in the open. A registered Ethiopian PLC you can verify before you reach out.",
  path: "/legal",
});

const POLICIES = [
  {
    title: "What an Ethiopian PLC means for you",
    body: "Doxa Innovations is a Private Limited Company (PLC) registered in Ethiopia, a formal, tax-paying legal entity with commercial registration, a Taxpayer ID, and a VAT number. That means there is a real, accountable company behind every contract, not an anonymous freelancer.",
  },
  {
    title: "The contract process",
    body: "Both parties sign a written digital agreement. It specifies the milestone payment schedule, the transfer of all deliverables to you on final payment, dispute-resolution terms, and our full legal details. You review and sign before any work, and any payment, begins.",
  },
  {
    title: "Payment policy",
    body: "There is never a full upfront payment. The typical model is 30% to begin, 40% at mid-delivery, and 30% on final delivery. Check the payment method, currency, account holder and due dates on your invoice. If bank details change, confirm the instructions with us by phone before sending money.",
  },
  {
    title: "Intellectual property",
    body: "Upon final payment, the custom source code, design files and assets we create for your project transfer to you under the agreement. Third-party software and licensed materials remain subject to their licences.",
  },
];

export default async function LegalPage() {
  const isEthiopia = await isEthiopianVisitor();
  return (
    <>
      <PageHeader
        title="Our legal standing, in the open"
        lead="Check our company registration, confirm who you will contract with and review our policies before making a payment."
      />

      <Section variant="muted" frame>
        <div className="mx-auto max-w-3xl">
          <h2 className="text-xl font-bold text-ink">Registration details</h2>
          <Reveal>
            <div className="mt-6">
              <LegalDetails showVerification={!isEthiopia} />
            </div>
          </Reveal>

          <div className="mt-10 space-y-3">
            <h2 className="font-display text-2xl font-semibold">Before you sign</h2>
            <p className="leading-7 text-ink-muted">Compare the registered company name with the name on your proposal and contract. Ask us to show the registration during your discovery call. If a detail differs, pause and contact us through the published channels.</p>
            <p className="leading-7 text-ink-muted">Keep the signed scope, payment schedule and written changes together. If someone sends an unexpected invoice or asks for a password, verify the request independently before responding.</p>
          </div>
          <div className="mt-12 space-y-8">
            {POLICIES.map((p) => (
              <Reveal key={p.title}>
                <div>
                  <h2 className="text-xl font-bold text-ink">{p.title}</h2>
                  <p className="mt-3 text-ink/70">{p.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <nav aria-label="Policies and contact" className="mt-10 flex flex-wrap gap-x-6 border-t border-line pt-6 font-semibold text-brand [&_a]:inline-flex [&_a]:min-h-11 [&_a]:items-center [&_a:hover]:underline">
            <Link href="/terms">Website and project terms</Link>
            <Link href="/privacy">Privacy policy</Link>
            <Link href="/contact">Contact us</Link>
          </nav>
        </div>
      </Section>
    </>
  );
}
