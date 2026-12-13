/** Digital titles shown in the public storefront, sold through Digistore24. `dsProductId` is the Digistore24 product id. */
export interface DsStoreBook {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly format: string;
  readonly price: number;
  readonly plan: string;
  readonly cover: string;
  readonly dsProductId: number;
}

export const DS_STORE_BOOKS: readonly DsStoreBook[] = [
  { id: "p20", title: "Seed of Faith — 60 Sacred Prayers", description: "A devotional collection of 60 prayers for protection, provision and daily gratitude.", price: 27, plan: "27", cover: "/media/seed-of-faith-27.jpg", dsProductId: 789712, format: "Digital download (PDF): 60 Sacred Prayers e-book + Faith & Abundance Blueprint + 3 bonus PDF guides (Midnight Peace Prayers, 21-Day Provision Declarations, Faith Daily Sanctuary Devotional)." },
  { id: "p40", title: "Seed of Faith — 120 Sacred Prayers", description: "120 prayers for mornings, family, marriage and children, for a steady daily routine.", price: 47, plan: "47", cover: "/media/seed-of-faith47.jpg", dsProductId: 789713, format: "Digital download: 120 Sacred Prayers e-book (PDF) + Faith & Abundance Blueprint (PDF) + 3 bonus PDF guides + 7 devotional audio files (MP3)." },
  { id: "p60", title: "Seed of Faith — 180 Sacred Prayers", description: "180 prayers that add peace in anxious nights, provision, healing and restoration.", price: 77, plan: "77", cover: "/images/faith-cover-sanctuary.jpg", dsProductId: 789714, format: "Digital download: 180 Sacred Prayers e-book (PDF) + Blueprint (PDF) + Family Reflection Guide (PDF) + 3 bonus PDF guides + 7 devotional audio files (MP3)." },
  { id: "plan90", title: "90-Day Faith Activation Plan", description: "A 90-day reading and prayer journal with daily Bible passages and reflection prompts.", price: 97, plan: "activation", cover: "/images/faith-cover-plan.jpg", dsProductId: 789717, format: "Digital download (PDF): 90-day reading and prayer plan with daily Bible passages and reflection prompts." },
  { id: "p80", title: "Seed of Faith — 240 Sacred Prayers", description: "The complete edition: all 240 prayers, including protection, guidance, gratitude and blessing.", price: 100, plan: "100", cover: "/images/faith-cover-altar.jpg", dsProductId: 789715, format: "Digital download: 240 Sacred Prayers e-book (PDF) + Blueprint (PDF) + Family Reflection Guide (PDF) + Family Devotional Collection (PDF) + 3 bonus PDF guides + 7 devotional audio files (MP3)." },
];
