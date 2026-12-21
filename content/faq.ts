import type { FaqItem } from "./types";

/**
 * Frequently asked questions. This SAME array renders the /how-it-works
 * accordion and the FAQPage JSON-LD, so the visible answers always match the
 * structured data (a Google requirement for FAQ rich results).
 */
export const FAQS: FaqItem[] = [
  {
    question: "Do I need to pay anything to get started?",
    answer:
      "No. The first call is free and there is no obligation. We start with a conversation, not an invoice.",
  },
  {
    question: "What if I'm not happy with the work?",
    answer:
      "Revisions are built into each stage and you approve before we advance. The contract specifies how many revision rounds are included, so there are no surprises.",
  },
  {
    question: "How do I pay you?",
    answer:
      "We accept PayPal, bank transfer to our US bank account, and direct transfer to our Ethiopian bank accounts. We don't use Wise. Invoices are issued in US Dollars, Euros, or Ethiopian Birr, per your preference.",
  },
  {
    question: "What currency do you invoice in?",
    answer:
      "US Dollars, Euros, or Ethiopian Birr, whichever you prefer.",
  },
  {
    question: "Can I see your legal registration?",
    answer:
      "Yes. Visit Legal & Trust to check our company details, or ask us to show our registration during the discovery call.",
  },
  {
    question: "What happens to my code at the end?",
    answer:
      "On final payment you own the code, designs and assets we create for you. Third-party materials keep their own licences.",
  },
];
