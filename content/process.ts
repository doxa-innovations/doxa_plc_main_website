import type { PaymentMilestone, ProcessStage } from "./types";

export const PROCESS_STAGES: ProcessStage[] = [
  {
    number: 1,
    slug: "discovery",
    title: "Discovery call",
    timing: "Free, 30 minutes",
    image: "/discovery-call.webp",
    alt: "An online project call at our Bishoftu office, with our registration on the desk.",
    description: "Send us a short note about the problem. We reply within one business day to arrange a video call. You meet the people who will work on your project and can ask to see our registration before sharing more.",
    action: "Walk us through one real task. For a store, that might be how a phone order reaches the warehouse. Tell us where it breaks down and what a successful order looks like.",
    outcome: "A shared goal, the constraints we need to check and a decision on whether to prepare a proposal. No payment is due.",
  },
  {
    number: 2,
    slug: "proposal",
    title: "Project proposal",
    timing: "3 to 5 business days",
    image: "/office_planning.png",
    alt: "Two members of Doxa’s team mapping a project on the office whiteboard.",
    description: "We turn the call into a written scope. It sets out the deliverables, proposed technology, timeline, responsibilities and price at each milestone. We separate what belongs in the first release from ideas that can wait.",
    action: "Read the proposal with the people who will use the product. If your warehouse must approve an order before payment, this is the time to check that the flow includes it. We revise the proposal with you before signing.",
    outcome: "A written plan you can compare with your budget, including what is outside the quote.",
  },
  {
    number: 3,
    slug: "agreement",
    title: "Contract signing",
    timing: "Before work begins",
    image: "/process/agreement.webp",
    alt: "Illustration of a digital agreement being signed on a tablet.",
    description: "We put the agreed scope, payment dates, review rounds and acceptance criteria into a digital contract. It names both parties and explains ownership, handover and how disagreements will be handled.",
    action: "Check who is authorised to approve work, what each milestone must demonstrate and when each invoice is due. Ask us to clarify anything that could be read two ways before either side signs.",
    outcome: "A signed copy for both sides. The first instalment starts design and development under the agreed terms.",
  },
  {
    number: 4,
    slug: "development",
    title: "Development & reviews",
    timing: "Every 1 to 2 weeks",
    image: "/workers.png",
    alt: "Doxa developers working together at the long white table in Bishoftu.",
    description: "We build in short cycles. You get a working preview in a separate test environment and a progress update. We walk through the changes, explain open questions and agree what to tackle next.",
    action: "Try the task from the first call. Place a test order, sign in as warehouse staff and check what happens if you reject it. Send us the steps that felt unclear or gave the wrong result.",
    outcome: "Reviewed features, a record of agreed fixes and a chance to approve any change to cost or timing before it goes ahead.",
  },
  {
    number: 5,
    slug: "launch",
    title: "Launch & handover",
    timing: "On final approval",
    image: "/process/handover.webp",
    alt: "Illustration of two colleagues comparing a menu editor with the live mobile site.",
    description: "We review the agreed launch checklist with you. After approval, we deploy to the agreed hosting environment and verify the critical journeys on the live product. The final payment releases the agreed project files and ownership.",
    action: "Have your team complete a task with its own account. Check that you can sign in, publish a change, find the source repository and contact the right person if something goes wrong.",
    outcome: "Your live product, access to the agreed accounts, project files and a handover guide covering hosting, administration and upkeep.",
  },
  {
    number: 6,
    slug: "support",
    title: "Post-launch support",
    timing: "30 days of bug fixes",
    image: "/process/support.webp",
    alt: "Illustration of a support engineer on a headset checking a monitoring screen.",
    description: "For the first 30 days after launch, we fix bugs in the delivered work at no extra charge. We compare a reported issue with the agreed behaviour and distinguish a defect from a request for a new feature.",
    action: "Tell us what you expected, the steps you took, the device you used and when it happened. A screenshot with personal information removed makes it easier to reproduce the issue.",
    outcome: "A way to report and verify fixes, plus the option of a monthly plan for monitoring, updates and continued development.",
  },
];

export const PAYMENT_MILESTONES: PaymentMilestone[] = [
  { label: "Project start", percent: 30, unlocks: "Once both sides sign, the first payment starts design and development." },
  { label: "Working preview", percent: 40, unlocks: "We deliver the core features for review against the agreed milestones." },
  { label: "Final handover", percent: 30, unlocks: "After final approval, payment transfers the agreed project files and ownership." },
];

/** Amounts are in cents (or santim), including while the total is edited. */
export function milestonePayments(input: string): number[] | null {
  const value = input.trim();
  if (!/^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{0,2})?$/.test(value)) return null;
  const [units, fraction = ""] = value.replaceAll(",", "").split(".");
  if (units.length > 10) return null;
  const total = Number(units) * 100 + Number(fraction.padEnd(2, "0"));
  if (total === 0) return null;
  const payments = PAYMENT_MILESTONES.map(({ percent }) => Math.round(total * percent / 100));
  // Keep the first and final payments equal. Attribute rounding to the middle.
  payments[1] = total - payments[0] - payments[2];
  return payments;
}
