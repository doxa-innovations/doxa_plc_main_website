import Link from "next/link";
import { buildMetadata } from "@/lib/metadata";
import { getSite } from "@/lib/content";
import {
  PolicyDocument,
  type PolicySection,
} from "@/components/marketing/PolicyDocument";

export const metadata = buildMetadata({
  title: "Website and Project Terms",
  description:
    "How Doxa handles proposals, project approvals, milestone invoices, changes, ownership, confidentiality, launch, support and closing a project.",
  path: "/terms",
});

export default async function TermsPage() {
  const site = await getSite();
  const sections: PolicySection[] = [
    {
      id: "scope",
      title: "Who these terms cover",
      paragraphs: [
        `${site.legalName} operates this website from Ethiopia. “We” and “us” refer to that company. “You” means a visitor or the person or organisation considering our services. If you approve work for an organisation, please ensure you have authority to do so.`,
        "These terms explain use of the public website and our usual project arrangements. Your signed agreement and any agreed written changes govern your project. If the documents differ, the signed terms take priority, subject to mandatory law. A product, demo or external service may have separate terms.",
      ],
    },
    {
      id: "site-use",
      title: "Using this website",
      paragraphs: [
        "You may browse, link to our pages and share them internally to evaluate our services. The text, designs, photographs, software and logos belong to Doxa or their respective owners. Showing a client’s work here does not transfer rights in it. Ask for permission before republishing materials unless applicable law permits your use.",
        "Use the forms for genuine enquiries. Do not impersonate someone, send unsolicited bulk messages, misuse access credentials, interfere with site operation or attempt to access private information. We may limit abusive traffic to protect visitors and the service.",
        "Portfolio examples describe particular projects. An illustrative brief shows how we would approach a problem. Outcomes, costs and timelines depend on your requirements. Some process images illustrate typical activities using scenes generated from our office photographs.",
      ],
    },
    {
      id: "proposals",
      title: "Enquiries and proposals",
      paragraphs: [
        "The discovery call is free. Sending a message, requesting a proposal or using a payment example does not place an order or reserve a start date. Please describe your goals, decision makers and any critical dependencies, without including passwords or confidential customer records.",
        "We use discovery to prepare a proposal covering the scope, deliverables, technical approach, schedule and phased price. The proposal should identify assumptions and exclusions, including any third-party costs. Check its validity period, currency and any taxes with us before accepting.",
        <>
          Both parties review and sign a written project agreement before paid
          work begins. Keep a copy of the signed version and its attachments.
          See <Link href="/how-it-works">our process</Link> for a walkthrough.
        </>,
      ],
    },
    {
      id: "responsibilities",
      title: "Responsibilities and timing",
      paragraphs: [
        "We agree who will supply content, data, translations, approvals and access to accounts. Please identify a person who can consolidate feedback and authorise decisions. Supply only materials you have the right to use and share.",
        "Dates may depend on timely feedback, working credentials and external approvals. If a dependency slips, we discuss the effect on delivery and agree the revised plan. Domain registration, payment approval and app store review can involve independent decisions outside either party’s control.",
      ],
    },
    {
      id: "changes",
      title: "Changes and revisions",
      paragraphs: [
        "Review rounds give you a chance to check work against the agreed brief. The contract sets their number and timing. Please report an issue with the expected result, what happened and a way to reproduce it.",
        "A new workflow, integration, language or platform can change the scope. For example, adding an in-store pickup option after approving delivery-only checkout may require new inventory and fulfilment rules. We describe the effect on cost, timeline and acceptance criteria and seek agreement before carrying out additional paid work.",
      ],
    },
    {
      id: "payments",
      title: "Invoices and payment",
      paragraphs: [
        "Our usual split is 30% to begin after signing, 40% when the core work is delivered for review and 30% on final approval. We do not require full payment upfront. The amount, due date and trigger for each instalment come from the signed schedule.",
        "Our available methods include PayPal and bank transfer. Confirm the agreed route, invoicing currency, taxes, bank charges and any withholding documentation in the proposal or invoice. We do not use Wise. If payment instructions change unexpectedly, verify them using a known contact before sending funds.",
        "Tell us promptly if a charge appears wrong. Refer to the invoice number and the milestone in question, without sending full payment credentials. Due dates, disputed amounts and any right to pause work are handled under the project agreement.",
      ],
    },
    {
      id: "approval",
      title: "Review, acceptance and launch",
      paragraphs: [
        "We provide previews for review as agreed. Use test information where possible. Keep preview links private and avoid using an unfinished system for live orders or sensitive records. Verify the features, content and permissions against the agreed criteria.",
        "At final review, identify outstanding defects and confirm who can approve release. Before a migration, agree on data responsibility, backups, any interruption and how to recover if the transfer fails. The handover plan identifies who controls hosting, domains, repositories and administrator access.",
      ],
    },
    {
      id: "ownership",
      title: "Ownership and licences",
      paragraphs: [
        "You keep rights to materials you supply. You authorise us to use those materials as needed to deliver the agreed project. On final payment we transfer the custom source code, design files and project assets we create for you under the agreement.",
        "Third-party software, open-source libraries, typefaces, stock material and hosted services retain their own licences. We cannot assign rights belonging to someone else. Check which subscriptions, accounts or licences you must maintain after delivery. Any reuse of pre-existing tools or display of your project in our portfolio should be addressed in the agreement.",
      ],
    },
    {
      id: "confidentiality",
      title: "Confidentiality and data",
      paragraphs: [
        "We treat non-public commercial information and project materials you share with us as confidential. We limit sharing to the people and providers who need it to deliver the work, or as otherwise authorised or required by law. Agree any additional confidentiality terms before sharing restricted materials.",
        <>
          Where a project involves personal data, agree roles, permitted
          processing, access, security, retention, incident reporting and return
          or deletion before transferring records. Our{" "}
          <Link href="/privacy">website privacy policy</Link> covers browsing
          and enquiries. Projects may need a separate data processing agreement.
        </>,
      ],
    },
    {
      id: "support",
      title: "Bug fixes and maintenance",
      paragraphs: [
        "Our standard delivery includes 30 days of bug fixes after launch at no extra charge. A defect is a failure of the delivered work to behave as agreed. Provide a clear report during the support window so we can reproduce it, assess the cause and verify the correction.",
        <>
          New features, later third-party changes and ongoing operation may
          require additional scope. A separate{" "}
          <Link href="/services/maintenance">maintenance plan</Link> can cover
          hosting, monitoring, security updates and changes. Confirm response
          times, coverage and exclusions in that plan.
        </>,
      ],
    },
    {
      id: "closing",
      title: "Suspension, cancellation and refunds",
      paragraphs: [
        "If circumstances change, contact the other party in writing. Identify the project, proposed stopping date, current milestone and any urgent access or data needs. Review the notice, cure and termination provisions in the signed agreement.",
        "Before closing a project, account for work delivered, amounts paid, approved expenses, outstanding commitments, materials to return and access to revoke. The agreement and applicable law determine any balance, refund or transfer of unfinished work. The milestone illustration alone does not determine a cancellation charge.",
      ],
    },
    {
      id: "disputes",
      title: "Service limits and disputes",
      paragraphs: [
        "We aim to keep site information accurate and available. Third-party links, prices and services can change. Confirm important details in writing. We cannot guarantee a particular sales result, search position or approval from a third-party platform.",
        `If an issue arises, contact ${site.email} with the relevant agreement, dates, supporting details and the outcome you seek. We will review it with you. For unresolved project disputes, follow the governing law, notice, remedy and dispute-resolution terms in the signed agreement. Nothing on this page excludes rights or remedies that applicable law does not allow the parties to waive.`,
        "We may update these website terms. The revision date identifies the version on this page. A website update does not amend a signed project agreement.",
      ],
    },
  ];
  return (
    <PolicyDocument
      title="Website and project terms"
      intro="How to use this site and what to check before signing, approving work or making a payment."
      sections={sections}
      site={site}
    />
  );
}
