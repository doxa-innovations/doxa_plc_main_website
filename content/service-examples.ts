/**
 * Initial matches, in editorial order. The migration resolves these to IDs once.
 * Subsequent changes (including clearing an entire list) belong to Olympus.
 * Keep this snapshot stable so existing installations and new ones agree.
 */
export const SERVICE_EXAMPLES: Record<string, string[]> = {
  "website-development": [
    "pejavu-food-truck-pejavu-website",
    "dubs-disc-golf-center-dubs-disc",
    "maor-lutheran-seminary",
    "classic-noodle-burger",
    "lce-church",
    "scholten-pattern-works",
    "zoa-international",
  ],
  "e-commerce": ["kla-construction-equipment", "fida-delivery"],
  "custom-software": [
    "zoa-international",
    "fida-delivery",
    "doxa-ledger",
    "pejavu-food-truck-pejavu-website",
    "tena-journal",
    "doxa-socials",
    "kla-construction-equipment",
  ],
  branding: ["scholten-pattern-works", "dubs-disc-golf-center-dubs-disc"],
  mobile: ["fida-delivery", "waga-wallet"],
  // Products we operate ourselves. These are not claims about client retainers.
  maintenance: ["doxa-ledger", "doxa-socials", "tena-journal", "waga-wallet"],
};
