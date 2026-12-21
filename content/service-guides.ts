import type { ContactInput } from "@/lib/validation";

type Guide = {
  projectType: ContactInput["projectType"];
  question: string;
  situation: string;
  decisions: [string, string][];
  /** Explain which part of a case study illustrates this service.
   * Only read for the case studies actually selected and published in Olympus. */
  highlights: Record<string, string>;
  prepare: string;
};

export const GUIDE_REVISION = "2026-12-21";

/** Illustrative briefs, separate from the actual projects selected in Olympus. */
export const GUIDES: Record<string, Guide> = {
  "website-development": {
    projectType: "Website",
    question: "Where is the food truck today?",
    situation:
      "Imagine a restaurant with a second kitchen on wheels. A hungry visitor has a phone in one hand and ten minutes to spare. The person running the truck has just changed locations.",
    decisions: [
      [
        "Start with the visitor’s next decision",
        "Today’s location, opening hours and menu need to fit on a phone. We put directions beside the address and keep the catering enquiry on a separate path so it can ask for a date, guest count and venue.",
      ],
      [
        "Give staff one place to make a change",
        "If the owner already maintains a calendar, we can use that schedule on the site. We agree what to show between stops and when an event is cancelled, then give staff a way to correct an entry.",
      ],
      [
        "Test a real lunch shift",
        "We open the page on a slow connection, check the map link and submit a catering request. Then someone from the restaurant changes the menu and checks the result without help. That last test tells us whether the editor is ready.",
      ],
    ],
    highlights: {
      "pejavu-food-truck-pejavu-website":
        "Guests can look up the truck’s next stop, download a menu or enquire about catering. The schedule comes from the owner’s Google Calendar, so a change to a stop reaches the website without a second edit.",
      "dubs-disc-golf-center-dubs-disc":
        "A player can check flight numbers and availability before visiting the shop. Staff can mark discs sold out and upload photos from a phone, without asking a developer to change the catalogue.",
      "maor-lutheran-seminary":
        "Prospective students can explore the seminary’s programmes and the beliefs behind them on a phone or a laptop. Staff manage the pages through a Filament editor.",
      "classic-noodle-burger":
        "When a dish changes, the Bishoftu restaurant can update its menu directly. Diners see the new selection on the same page they use to decide what to order.",
      "lce-church":
        "Someone visiting for the first time can find a clear introduction to the church’s beliefs and teaching. The church can revise that material in its own publishing area.",
      "scholten-pattern-works":
        "We organised the manufacturer’s work into pages its customers can explore, then built a content editor around that structure. The team can keep the site current as its work changes.",
      "zoa-international":
        "The public website sits alongside a restricted application for programme staff in Ethiopia. Visitors can learn about the work while access to individual records stays with authorised staff.",
    },
    prepare:
      "Bring your current site, the three things customers ask most often and an example of a change you make every week.",
  },
  "e-commerce": {
    projectType: "E-Commerce",
    question: "What if two people buy the last one?",
    situation:
      "A parts dealer lists the same hydraulic pump on a marketplace and in its own store. One unit is left. A customer checks out on the website while a marketplace order arrives.",
    decisions: [
      [
        "Decide which stock count wins",
        "We map each listing to a single stock code and choose the system that owns the count. The product page needs the right fit, condition, photos and shipping options before a buyer commits.",
      ],
      [
        "Follow the payment through checkout",
        "We agree when to reserve the unit and when a failed payment releases it. A slow payment provider can send the same confirmation twice, so the store must recognise the order and avoid a second shipment.",
      ],
      [
        "Put exceptions in front of staff",
        "When an outside channel is slow to update, staff need to see the conflict, contact the buyer and resolve it. We rehearse a cancellation, a refund and a return to stock with the people who will actually pack the order.",
      ],
    ],
    highlights: {
      "kla-construction-equipment":
        "A buyer can order equipment directly from KLA at a discount. The store uses the eBay API to synchronise available stock, and staff manage the catalogue and orders through one admin panel.",
      "fida-delivery":
        "For a delivery order, the customer needs the local shop’s available items, a delivery fee and payment confirmation. Fida keeps those details with the order as it goes from checkout to dispatch.",
    },
    prepare:
      "Bring a few real products, the places you sell, your delivery rules and one recent order that was difficult to fulfil.",
  },
  "custom-software": {
    projectType: "Custom Software",
    question: "Can two teams work on the same record offline?",
    situation:
      "A field officer visits a family while the office team updates the same case. The officer has no connection until the end of the day. Both changes matter.",
    decisions: [
      [
        "Map the work before drawing the dashboard",
        "We follow a case from registration to review. A field officer, a supervisor and a reporting team need different information. We agree which actions each person can take and what history must be kept.",
      ],
      [
        "Design for a dropped connection",
        "We decide what may stay on the device and show which records still need to sync. If the two teams edit the same answer, a reviewer can compare the conflicting values before choosing what to keep.",
      ],
      [
        "Rehearse the first day of use",
        "We import a small, anonymised sample, disconnect the device, make changes and reconnect. The team checks for duplicates, verifies permissions and compares the resulting report against the one they use today.",
      ],
    ],
    highlights: {
      "zoa-international":
        "Field teams can work without a connection and review possible duplicate registrations without exposing private details. The application supports English and Amharic, with permissions and an audit trail for sensitive records.",
      "fida-delivery":
        "Dispatchers assign riders in a staff console. Both the rider app and the customer’s tracking screen use the same order record, including orders placed through Telegram.",
      "pejavu-food-truck-pejavu-website":
        "The booking form checks availability against the live truck schedule. Catering requests and regular stops use the same calendar, helping staff avoid double bookings.",
      "kla-construction-equipment":
        "We connected the dealer’s own store to the eBay API. The team can manage listings centrally while stock changes reach both sales channels.",
      "doxa-ledger":
        "An owner needs to see which payments are awaiting approval and how spending affects available cash. Ledger puts those decisions in the same place as the accounting records.",
      "tena-journal":
        "Members can enter meals directly or through a connected assistant. The journal combines those entries with activity records for a weekly review in English or Amharic.",
      "doxa-socials":
        "Someone who prints a QR code on a business card can change the links behind it later. The editor updates the public page while the printed code keeps working.",
    },
    prepare:
      "Bring a blank form or a redacted spreadsheet, the roles involved and an example of an exception your team handles by hand.",
  },
  branding: {
    projectType: "Branding",
    question: "Will the same mark work on a sign and a phone?",
    situation:
      "A workshop wins business through referrals. A customer who recognises its name on a building should recognise the same company on a quote, a website and a tiny social profile.",
    decisions: [
      [
        "Find what customers already recognise",
        "We look at the existing mark, the work itself and the places customers encounter it. We decide which details are worth carrying forward and which disappear at small sizes.",
      ],
      [
        "Compare ideas in real settings",
        "We put the strongest directions on a sample quotation, a phone screen and a storefront mockup. A one-colour version tests the silhouette. A small-screen test shows whether the lettering is still legible.",
      ],
      [
        "Make the identity usable without a designer",
        "We package vector masters, web exports and social crops. A guide shows which mark to use on light and dark backgrounds, how much space to leave and how to pair the typefaces in everyday documents.",
      ],
    ],
    highlights: {
      "scholten-pattern-works":
        "We developed a logo, colour palette and type system for the Wisconsin manufacturer, then applied them to a website its staff can maintain.",
      "dubs-disc-golf-center-dubs-disc":
        "The visual identity draws on Vollrath Park, home of the course and pro shop. It ties together the course guide, disc catalogue and the email a visitor receives after contacting the shop.",
    },
    prepare:
      "Bring your current artwork, a few places the identity must appear and examples of what customers recognise about you.",
  },
  mobile: {
    projectType: "Mobile App",
    question: "What happens when a rider loses signal?",
    situation:
      "A rider collects an order and heads into a street with patchy coverage. The customer is watching a map. Dispatch needs to know whether the pickup actually happened.",
    decisions: [
      [
        "Separate the journeys",
        "The rider needs a clear pickup action and the next stop. The customer needs an estimate and a way to reach support. We prototype both journeys on a physical phone before committing to the screens.",
      ],
      [
        "Handle gaps in the connection",
        "We show the last confirmed location and when it arrived. A pending update stays visible to the rider until the server confirms it. Retrying the same action must not create a second delivery.",
      ],
      [
        "Test beyond the simulator",
        "We test on the devices people carry, including a phone with location permission denied and one waking from battery saver. We run a delivery from order to drop-off, then prepare the release and store materials for the agreed platforms.",
      ],
    ],
    highlights: {
      "fida-delivery":
        "Customers place and track orders in the Android app. Riders use a separate app for assignments, pickup details and drop-off instructions. A status change from the rider updates the customer’s view and the dispatch console.",
      "waga-wallet":
        "The Android app keeps budgets, accounts and reports available offline. A bank message can become a suggested transaction, which the owner approves before it is recorded.",
    },
    prepare:
      "Bring the phones your users carry, a description of their most frequent task and the places where connectivity is unreliable.",
  },
  maintenance: {
    projectType: "Maintenance",
    question: "The site is up. Can a customer still place an order?",
    situation:
      "A store’s home page loads normally, but a change at its payment provider leaves orders waiting for confirmation. The owner learns about it from a customer.",
    decisions: [
      [
        "Agree what needs watching",
        "We list the critical actions with the owner. A basic uptime check can tell us the server responds. A separate test of the order flow can reveal a broken integration while the home page is still healthy.",
      ],
      [
        "Trace the failure and test a fix",
        "We compare the last successful order with a failed one, check the provider’s response and reproduce the fault away from live customers. Before release we agree how to undo the change if it causes a new problem.",
      ],
      [
        "Check what happened to existing orders",
        "After the fix, we verify a fresh checkout and identify any earlier orders still waiting. We give staff a way to reconcile them and add a check for the same failure. The support agreement defines who responds and when.",
      ],
    ],
    highlights: {
      "doxa-ledger":
        "Businesses return to Ledger to record bills, payments and income. When we change a workflow, we can follow a payment back to the bill and check how both appear in the accounts.",
      "doxa-socials":
        "People print a QR code once and change the links it opens over time. That makes the destination of a previously printed code an important check after updates.",
      "tena-journal":
        "A daily journal accumulates history. A change to meal entry also needs checking against earlier entries and the weekly review, in both English and Amharic.",
      "waga-wallet":
        "The phone can be offline during a release. Sync needs to keep working when the phone reconnects with changes that were made before the update.",
    },
    prepare:
      "Bring a list of the systems you rely on, who manages them today and a recent incident. Keep passwords out of the enquiry form.",
  },
};
