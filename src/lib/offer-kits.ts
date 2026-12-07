import type { PrayerCount } from "@/lib/prayer-tiers";

/**
 * Front-offer kits: single source for the names, contents and free bonus shown on the
 * offer pages and delivered after payment, so the page never promises more than is sent.
 */
export type KitAmount = "27" | "47" | "77" | "100";

export interface OfferKit {
  amt: KitAmount;
  price: string;
  /** Benefit-led name shown to the buyer. */
  name: string;
  prayers: PrayerCount;
  /** How long the kit lasts at one prayer a day. */
  rhythm: string;
  /** Product name to paste in Mundpay; must keep "<N> Sacred Prayers" so the webhook identifies the tier. */
  mundpayName: string;
  img: string;
  fallback: string;
}

export const OFFER_KITS: readonly OfferKit[] = [
  { amt: "27", price: "$27", name: "Essential Blessing Kit", prayers: 20, rhythm: "A prayer a day for almost 3 weeks", mundpayName: "Seed of Faith — Essential Blessing Kit (20 Sacred Prayers + Bonus)", img: "/seed-of-faith-27.jpg", fallback: "/seed-of-fath-27.jpg" },
  { amt: "47", price: "$47", name: "Family & Provision Kit", prayers: 40, rhythm: "40 days of daily prayer", mundpayName: "Seed of Faith — Family & Provision Kit (40 Sacred Prayers + Bonus)", img: "/seed-of-faith47.jpg", fallback: "/seed-of-faith47.jpg" },
  { amt: "77", price: "$77", name: "Restoration Kit", prayers: 60, rhythm: "Two months of daily prayer", mundpayName: "Seed of Faith — Restoration Kit (60 Sacred Prayers + Bonus)", img: "/seed-of-fath-77.jpg", fallback: "/seed-of-fath-77.jpg" },
  { amt: "100", price: "$100", name: "Complete Kingdom Kit", prayers: 80, rhythm: "Nearly three months of daily prayer", mundpayName: "Seed of Faith — Complete Kingdom Kit (80 Sacred Prayers + Bonus)", img: "/seed-of-faith-100.jpg", fallback: "/seed-of-faith-100.jpg" },
];

export interface KitBonus { title: string; summary: string; pdf: string }

/** Free bonus guides (PDF) emailed with every kit. Each file must exist in /media/ebooks. */
export const KIT_BONUSES: readonly KitBonus[] = [
  { title: "Midnight Peace Prayers", summary: "14 night prayers for anxious and sleepless nights", pdf: "Midnight-Peace-Prayers.pdf" },
  { title: "21-Day Provision Declarations", summary: "A daily verse, declaration and small step about provision", pdf: "21-Day-Provision-Declarations.pdf" },
  { title: "Faith Daily Sanctuary", summary: "30 morning devotionals, SOS prayers and an answered-prayer journal", pdf: "Faith-Daily-Sanctuary-Devotional.pdf" },
];

export interface AppFeature { title: string; summary: string }

/** What the members web app already unlocks for every buyer; names match the app's own screens. */
export const APP_FEATURES: readonly AppFeature[] = [
  { title: "21-Day Activation Journey", summary: "A guided step for each day" },
  { title: "Midnight War Room", summary: "Prayers and calming audio for fear and sleepless nights" },
  { title: "5-Minute Morning Sacred Ritual", summary: "Timer, decree and breathwork to start the day" },
  { title: "Guided Prayer Audios", summary: "Listen and pray along on your phone" },
  { title: "Daily Archangel Word", summary: "A new word and blessing to draw each day" },
  { title: "Certificate of Divine Covenant", summary: "A keepsake with your name" },
];

/** Practical facts shown on every kit. */
export const KIT_INCLUDES: readonly string[] = [
  "Prayers for 12 areas of life: protection, family, finances, healing, debt, guidance and more",
  "Sent to your email right after payment · no login or password",
];

export function kitFor(amt: string | null | undefined): OfferKit | undefined {
  return OFFER_KITS.find((k) => k.amt === amt);
}
