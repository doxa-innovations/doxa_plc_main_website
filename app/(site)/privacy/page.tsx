import { buildMetadata } from "@/lib/metadata";
import { getSite } from "@/lib/content";
import {
  PolicyDocument,
  type PolicySection,
} from "@/components/marketing/PolicyDocument";
import { CookieSettingsLink } from "@/components/consent/CookieSettingsLink";

export const metadata = buildMetadata({
  title: "Privacy Policy",
  description:
    "What Doxa Innovations records on this website, even if you decline cookies, who receives your information and how to exercise your privacy rights.",
  path: "/privacy",
});

export default async function PrivacyPage() {
  const site = await getSite();
  const sections: PolicySection[] = [
    {
      id: "scope",
      title: "Who handles your information",
      paragraphs: [
        `${site.legalName} operates this website from ${site.address.city}, Ethiopia. We decide how to use website enquiries and visit information and act as the data controller for those activities. Contact us at ${site.email} about this notice or a request concerning your information.`,
        "This notice covers our public website, project enquiries and initial discussions. Products linked from our portfolio may have their own privacy notices. If we process information for a client under their instructions, the client agreement and the client’s own notice govern that processing.",
      ],
    },
    {
      id: "enquiries",
      title: "Enquiries and correspondence",
      paragraphs: [
        "Browsing does not require an account. To use the enquiry form, provide your name, email, country, project type, budget range and message. Your company is optional. You can choose “Not sure yet” for the budget. Without the required details the form cannot send your enquiry. You can also email us directly.",
        "We keep your enquiry, correspondence, follow-up status and internal notes so our team can respond, arrange a call and prepare a proposal. Our system attempts to send a notification to the team and a confirmation to you. It may keep delivery status and which visit first or most recently brought you to us.",
        "Please use a general description or a redacted example. Keep passwords, payment card details, identity documents, medical information and private records of your customers out of this form.",
      ],
    },
    {
      id: "visits",
      title: "What we measure without cookies",
      paragraphs: [
        "We record visits even if you decline optional cookies. A visit may include the landing page, referring site, campaign parameters, country supplied by our network provider, device category, time and consent status. We use this to understand how people find our services. Avoid putting sensitive information in links.",
        "Our server combines the network address and browser details with a daily secret-based value to recognise repeat requests. The visit record stores a hash in place of the raw IP address. The value changes at midnight UTC. This is pseudonymous data. A matching visit can be linked to an enquiry, and that association can remain after the daily value changes.",
        "Network and hosting providers still handle IP addresses to deliver requests. Security logs and error reports are separate from the visit table. Rejecting analytics does not disable the basic operation, security checks or first-party visit counts described here.",
      ],
    },
    {
      id: "purposes",
      title: "Purposes and grounds for use",
      paragraphs: [
        "We use contact details to take steps you request before a contract and, if you engage us, to perform the agreement. We may also need business records to meet applicable accounting or legal obligations, respond to lawful requests and establish or defend claims.",
        "We rely on legitimate interests where permitted for site reliability, fraud prevention and understanding which sources lead to enquiries. These interests must be weighed against your rights. Optional analytics and marketing storage depend on your choices. You can object to processing based on legitimate interests and withdraw consent for optional uses.",
        "Spam controls may reject a submission. If a genuine enquiry fails, email us for personal review. Our team decides how to respond to project requests. We do not sell or rent personal data or use website measurements to make decisions with legal or similarly significant effects about you.",
      ],
    },
    {
      id: "cookies",
      title: "Cookies and local preferences",
      paragraphs: [
        "The doxa_consent cookie remembers your selection for up to 12 months. We record the choice, time, action, policy version, country, daily hash and any existing visitor identifier so we have a record of the decision. We may ask again when the purposes change.",
        "If you enable analytics, the first-party doxa_vid cookie holds a random identifier that can link visits across days. It lasts up to 12 months from renewal. Turning analytics off tells our server to clear it. A previous visit or enquiry already on file is not automatically erased by this change.",
        "The doxa-theme preference in local storage remembers a manual theme change until the next scheduled light or dark switch. A country preference, if present, can affect local pricing. Staff sign-in uses separate authentication cookies. Blocking storage may prevent the site from remembering preferences.",
        <>
          You can revisit your choices on this device at any time.{" "}
          <CookieSettingsLink className="inline-flex min-h-11 items-center font-medium text-brand underline underline-offset-4" />{" "}
          is also available in the footer. Clearing browser data or using
          another browser may require you to choose again.
        </>,
      ],
    },
    {
      id: "analytics",
      title: "Optional analytics and advertising",
      paragraphs: [
        "Analytics and marketing are separate choices and default to off. Where configured, Google Tag Manager loads with consent signals. Google services may receive technical requests and limited signals about consent even when optional storage is refused. A request can include browser and connection information.",
        "With analytics enabled, Google Analytics can measure sessions, pages and interactions. Microsoft Clarity can create heatmaps and replay a visit from pointer movement, taps, scrolling and visible page content. A replay can show how you used our pages. Do not include sensitive information in a message.",
        "Marketing permission allows advertising measurement, such as attributing an enquiry to an advert. The form sends a conversion event after a successful submission. The event itself contains no name, email or message. You can disable either category without losing access to the website or contact form.",
        <>
          See{" "}
          <a href="https://policies.google.com/privacy">
            Google’s privacy policy
          </a>{" "}
          and{" "}
          <a href="https://privacy.microsoft.com/privacystatement">
            Microsoft’s privacy statement
          </a>{" "}
          for how these providers use information.
        </>,
      ],
    },
    {
      id: "operations",
      title: "Security and diagnostics",
      paragraphs: [
        "Cloudflare delivers site content and provides country and security signals. Where enabled, Turnstile checks form submissions using browser and network signals. Our server also uses the IP address temporarily to limit repeated submissions. Failed checks can prevent a message from being sent.",
        "Doxa Watch can collect performance timings, page or request details, error messages and diagnostic information to help us investigate faults. Access to the administration area requires authentication. No internet transmission or storage method can eliminate every risk. Please alert us if a message appears to expose personal information.",
      ],
    },
    {
      id: "embeds",
      title: "Videos, maps and external links",
      paragraphs: [
        "The office walkthrough and thank-you video show still images until you press play. Playing a video loads YouTube’s player in privacy-enhanced mode. Google can receive the video identifier, IP address, browser information and playback activity and may use device storage. Skip playback to avoid that player connection.",
        "The About page embeds Google Maps. As the map comes into view, your browser may contact Google even if you do not click the map. Opening directions, messaging links, the registration portal or a portfolio site connects you to another provider with its own terms and privacy practices.",
      ],
    },
    {
      id: "sharing",
      title: "Recipients and overseas processing",
      paragraphs: [
        "Our team, hosting and database providers, content delivery network, backup and email services handle information needed for their tasks. Optional measurement providers and embedded content providers receive the information described above. We may disclose records to professional advisers or public authorities where necessary and permitted by law.",
        "Our team is in Ethiopia. Hosting, messaging and technology providers may operate in other countries, including the United States and countries in Europe. The destination depends on the service and its routing. Data protection rules abroad may differ. Transfers are subject to applicable restrictions, safeguards and any required permissions. Contact us for details about a specific service or transfer.",
      ],
    },
    {
      id: "retention",
      title: "How long records are kept",
      paragraphs: [
        "Our cleanup process targets visit records older than 425 days, about 14 months. Records can remain until the next cleanup runs. It does not erase attribution already attached to an enquiry, the enquiry itself or records of your choices. Cookie expiry is separate from server-side retention.",
        "We keep enquiries and correspondence while responding, managing a client relationship or handling a dispute, and for any further period required for legal or accounting records. We retain evidence of consent and withdrawal as needed to demonstrate those choices. Once a purpose and any retention obligation end, records should be erased or anonymised.",
        "Copies in backups may remain until the backup cycle expires. Google and Microsoft apply their own retention rules and account settings to information they receive. You can ask about a particular record and its retention period.",
      ],
    },
    {
      id: "rights",
      title: "Your rights and complaints",
      paragraphs: [
        "Depending on applicable law, you may ask for access to your data, a copy in a portable format, correction, erasure or restricted use. You may object to certain processing and ask for human review of automated decisions. Withdrawing consent changes future processing and does not undo earlier lawful use.",
        `Write to ${site.email} from the address you used. Describe the request and give an approximate date or relevant page. We may ask for enough information to verify your identity or authority. Some visit records cannot be reliably matched to you. Where a legal obligation or claim prevents deletion, we will explain the limitation.`,
        <>
          You may raise a complaint with the{" "}
          <a href="https://pdp.eca.et/">Ethiopian Communications Authority</a>{" "}
          or another competent authority. Ethiopia’s{" "}
          <a href="https://justice.gov.et/en/law/personal-data-protection-proclamation/">
            Personal Data Protection Proclamation No. 1321/2024
          </a>{" "}
          sets out rights and responsibilities concerning personal data.
        </>,
      ],
    },
    {
      id: "changes",
      title: "Children and policy updates",
      paragraphs: [
        "This business website is intended for people enquiring about professional services. If you believe a child has shared personal information with us, contact us so we can review and address it.",
        "We update this page as the website and our practices change. The revision date identifies this version. Where a new use requires fresh permission, we will ask before relying on that permission.",
      ],
    },
  ];
  return (
    <PolicyDocument
      title="Privacy policy"
      intro="What we collect, what happens when you decline cookies and how to ask us about your data."
      sections={sections}
      site={site}
    />
  );
}
