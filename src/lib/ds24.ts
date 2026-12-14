/**
 * Digistore24 funnel only. The quiz, /offer and Mundpay checkout do not import this module.
 * Prices and product ids are the one-time USD products in the Digistore24 panel.
 */

export const DS_SUPPORT_EMAIL = "support.fakko.solutions@gmail.com";

export const DS24_SALES_BADGE = "https://www.digistore24.com/trusted-badge/50322/ADECa9gZZwEU0CC/salespage";
export const DS24_THANKYOU_BADGE = "https://www.digistore24.com/trusted-badge/50323/oIih1B9wZW2sjbn/thankyoupage";
export const DS24_UPSELL_JS = "https://www.digistore24-scripts.com/service/digistore.js";

/** Retailer line Digistore24 asks vendors to show on the sales page. */
export const DS_RETAILER_DISCLAIMER =
  "The retailer of the products on this page is Digistore24 Inc., 360 Central Avenue, Suite 800, St. Petersburg, FL 33701, USA. Digistore24 Inc. is the merchant of record. Digistore24 handles the order process, billing, and customer service for these purchases.";

export function isDigistorePath(pathname: string): boolean {
  return pathname === "/ds" || pathname.startsWith("/ds/");
}

const CHECKOUT_ORIGIN = "https://www.checkout-ds24.com";

/** Copy utm_* parameters from the current page onto a Digistore24 URL. Other parameters are left out. */
export function copyUtms(url: URL, search: string): void {
  const raw = search.startsWith("?") ? search.slice(1) : search;
  const incoming = new URLSearchParams(raw);
  for (const [key, value] of incoming) {
    if (value && key.toLowerCase().startsWith("utm_")) url.searchParams.append(key, value);
  }
}

export function ds24ProductUrl(productId: number, search = ""): string {
  const url = new URL(`${CHECKOUT_ORIGIN}/product/${productId}`);
  copyUtms(url, search);
  return url.toString();
}

/** Yes/No targets used by digistore.js on an upsell page. template=light stays on the Yes link. */
export function ds24AnswerUrl(answer: "yes" | "no", search = ""): string {
  const url = new URL(`${CHECKOUT_ORIGIN}/answer/${answer}`);
  if (answer === "yes") url.searchParams.set("template", "light");
  copyUtms(url, search);
  return url.toString();
}

/** Shown on the thank-you page. Digistore24 asked for this sentence word for word. */
export const DS_BILLING_SENTENCE =
  "Billing is handled by Digistore24, and the charge will appear on your statement as Digistore24.";

/** Placed on the sales page, in each order box, and on the refund page. */
export const DS_GUARANTEE_LINE =
  "60-day money-back guarantee. You can request a full refund within 60 days of the purchase date.";

export const DS_EMAIL_DELIVERY =
  "After purchase, Digistore24 emails the download link to the email address used at checkout. The same link is on the Digistore24 receipt page. Nothing is shipped.";

export interface DsProduct {
  readonly id: number;
  readonly price: number;
  readonly name: string;
  readonly summary: string;
  /** Plain format line: PDF, audio, or browser page. */
  readonly format: string;
  readonly includes: readonly string[];
  readonly delivery: string;
}

const INCLUDED_GUIDES = [
  "Midnight Peace Prayers (PDF) — 14 written night prayers",
  "21-Day Provision Declarations (PDF) — a verse and a short written declaration for each of 21 days",
  "Faith Daily Sanctuary Devotional (PDF) — 30 short morning readings",
] as const;

const BLUEPRINT = "Faith & Abundance Blueprint (PDF) — a written reading guide";
const AUDIOS = "7 devotional audio files (MP3)";

/** Front kits. Contents match the files delivered for that prayer count. */
const PDF_GUIDES = "Digital PDF prayer guides.";
const PDF_AND_AUDIO = "Digital PDF prayer guides and MP3 audio.";

export const DS_KITS: readonly DsProduct[] = [
  {
    id: 789712,
    price: 27,
    name: "Essential Blessing Kit — 60 Sacred Prayers",
    summary: "One payment of $27.",
    format: PDF_GUIDES,
    delivery: DS_EMAIL_DELIVERY,
    includes: ["60 Sacred Prayers (PDF e-book)", BLUEPRINT, ...INCLUDED_GUIDES],
  },
  {
    id: 789713,
    price: 47,
    name: "Family & Provision Kit — 120 Sacred Prayers",
    summary: "One payment of $47.",
    format: PDF_AND_AUDIO,
    delivery: DS_EMAIL_DELIVERY,
    includes: ["120 Sacred Prayers (PDF e-book)", BLUEPRINT, ...INCLUDED_GUIDES, AUDIOS],
  },
  {
    id: 789714,
    price: 77,
    name: "Restoration Kit — 180 Sacred Prayers",
    summary: "One payment of $77.",
    format: PDF_AND_AUDIO,
    delivery: DS_EMAIL_DELIVERY,
    includes: ["180 Sacred Prayers (PDF e-book)", BLUEPRINT, "Family Reflection Guide (PDF)", ...INCLUDED_GUIDES, AUDIOS],
  },
  {
    id: 789715,
    price: 100,
    name: "Complete Kingdom Kit — 240 Sacred Prayers",
    summary: "One payment of $100.",
    format: PDF_AND_AUDIO,
    delivery: DS_EMAIL_DELIVERY,
    includes: [
      "240 Sacred Prayers (PDF e-book)",
      BLUEPRINT,
      "Family Reflection Guide (PDF)",
      "Family Devotional Collection (PDF)",
      ...INCLUDED_GUIDES,
      AUDIOS,
    ],
  },
];

/** Optional add-on. Sold on its own order form; also used as the kit order-form add-on. */
export const DS_PSALM91: DsProduct = {
  id: 789716,
  price: 17,
  name: "Psalm 91 Divine Shield Prayer Pack",
  summary: "Optional add-on. One payment of $17.",
  format: "Digital PDF prayer guide and MP3 audio.",
  delivery: DS_EMAIL_DELIVERY,
  includes: ["Psalm 91 Divine Shield Prayer Pack (PDF prayer guide)", "3 Psalm 91 audio files (MP3)"],
};

export const DS_ACTIVATION_INCLUDES = [
  "90 days of written morning prayers",
  "A daily scripture and a short written reflection",
  "Weekly declarations to speak aloud",
  "A printable 90-day progress tracker",
] as const;

export const DS_ACTIVATION: DsProduct = {
  id: 789717,
  price: 97,
  name: "90-Day Faith Activation Plan",
  summary: "One payment of $97.",
  format: "Digital PDF prayer plan.",
  delivery: DS_EMAIL_DELIVERY,
  includes: DS_ACTIVATION_INCLUDES,
};

/** Same plan as 789717, offered at $47 on its own order step. */
export const DS_ACTIVATION_OFFER: DsProduct = {
  id: 789718,
  price: 47,
  name: "90-Day Faith Activation Plan",
  summary: "The same digital PDF plan as the $97 edition. One payment of $47 on this page.",
  format: "Digital PDF prayer plan.",
  delivery: DS_EMAIL_DELIVERY,
  includes: DS_ACTIVATION_INCLUDES,
};

export const DS_VIP: DsProduct = {
  id: 789719,
  price: 37,
  name: "Sanctuary VIP Pass",
  summary: "One payment of $37. No subscription and no monthly fee.",
  format: "A digital PDF devotional, plus a web app that opens in the browser. Online access is for 12 months. The PDF is yours to download and keep. There is no app-store download.",
  delivery:
    "After purchase, Digistore24 emails the PDF download link and the link that opens the web app in a browser. Nothing is shipped.",
  includes: [
    "Faith Daily Sanctuary Devotional (PDF), yours to download and keep",
    "Online access for 12 months to a browser page with a short daily verse and prayer, prayers for difficult moments, and an answered-prayer journal",
  ],
};

export const DS_SEALS: DsProduct = {
  id: 789720,
  price: 47,
  name: "The 7 Holy Seals",
  summary: "One payment of $47.",
  format: "Digital PDF prayer study.",
  delivery: DS_EMAIL_DELIVERY,
  includes: ["The 7 Holy Seals Family Prayer Study (PDF)", "Seven written prayers, one for each day of the week, for reading at home with family"],
};

export function dsHead(title: string, description: string, path: string) {
  const url = `https://jesuscristoapp.com${path}`;
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:url", content: url },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: url }],
  };
}
