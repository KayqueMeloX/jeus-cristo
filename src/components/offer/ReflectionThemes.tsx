import { Bird, BookOpen, Cross, HeartHandshake, Home, Sparkles, Sunrise, Users, Wheat, Wind, type LucideIcon } from "lucide-react";

interface ReflectionTheme { label: string; Icon: LucideIcon }

const THEMES: readonly ReflectionTheme[] = [
  { label: "My Future", Icon: Sunrise },
  { label: "Faith Decision", Icon: Cross },
  { label: "Dream Home", Icon: Home },
  { label: "Daily Faith", Icon: BookOpen },
  { label: "Happy Family", Icon: Users },
  { label: "Inner Peace", Icon: Bird },
  { label: "Abundance", Icon: Wheat },
  { label: "Renewed Hope", Icon: Sparkles },
  { label: "Letting Go", Icon: Wind },
  { label: "Gratitude", Icon: HeartHandshake },
];

/** The reflection themes covered by the prayers, shown as a two-column grid of gold tiles. */
export function ReflectionThemes() {
  return (
    <section aria-labelledby="themes-heading" className="theme-sanctuary mx-auto my-8 max-w-[440px]">
      <h2 id="themes-heading" className="mb-4 font-serif text-2xl text-primary">Your themes for reflection:</h2>
      <ul className="grid grid-cols-2 gap-3">
        {THEMES.map(({ label, Icon }) => (
          <li key={label} className="flex min-w-0 items-center gap-2.5 rounded-xl border border-primary bg-card/70 px-3 py-3 text-left">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-primary/20">
              <Icon aria-hidden="true" className="h-5 w-5 text-primary" />
            </span>
            <span className="min-w-0 font-serif text-base leading-tight text-foreground">{label}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
