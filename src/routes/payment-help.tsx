import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowRight, BookOpen, CircleAlert, Gift, ShieldCheck, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { claimRecovery, recoveryCheckoutUrl } from "@/lib/back-redirect";
import { APP_FEATURES, KIT_BONUSES } from "@/lib/offer-kits";

export const Route = createFileRoute("/payment-help")({
  component: PaymentHelp,
  head: () => ({ meta: [
    { title: "Seed of Faith — Payment Help & $47 Prayer Plan" },
    { name: "description", content: "Find help if your bank declined payment or you chose not to buy. Choose 40 sacred prayers for a one-time payment of $47." },
    { property: "og:title", content: "Seed of Faith — Payment Help & $47 Prayer Plan" },
    { property: "og:description", content: "Payment support and the 40-prayer guide for $47, with a 30-day money-back guarantee." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex, nofollow" },
  ] }),
});

function PaymentHelp() {
  const [checkout, setCheckout] = useState(recoveryCheckoutUrl(""));
  useEffect(() => {
    setCheckout(recoveryCheckoutUrl(window.location.search));
    try { claimRecovery(window.sessionStorage); } catch { /* Storage may be blocked. */ }
  }, []);
  return (
    <div className="theme-sanctuary min-h-screen bg-background font-serif text-foreground">
      <main className="mx-auto max-w-2xl px-5 py-10 sm:py-16">
        <p className="mb-4 text-center text-sm text-muted-foreground">My Faith Sanctuary</p>
        <section aria-labelledby="recovery-heading" className="mb-8 border-y-2 border-primary bg-primary/10 px-4 py-6 text-center">
          <CircleAlert aria-hidden="true" className="mx-auto mb-3 h-8 w-8 text-primary" />
          <h2 id="recovery-heading" className="text-2xl font-bold sm:text-3xl">Did your bank decline the payment — or did you decide not to buy?</h2>
          <p className="mt-3 text-base leading-relaxed">If your bank declined your payment, or you changed your mind about buying, you can choose the $47 prayer plan instead.</p>
          <p className="mt-2 text-sm text-muted-foreground">Returning here does not confirm a bank decline. Check your bank’s message before trying again.</p>
        </section>
        <h1 className="text-center text-3xl font-bold sm:text-4xl">Seed of Faith</h1>
        <p className="mx-auto mt-4 max-w-lg text-center text-lg text-muted-foreground">Another option for your daily prayer journey.</p>
        <img src="/seed-of-faith47.jpg" alt="Seed of Faith — 40 Sacred Prayers guide" width={320} height={320} className="mx-auto my-7 aspect-square w-full max-w-64 rounded-lg object-cover" />
        <h2 className="text-center text-2xl font-bold">40 Sacred Prayers — $47</h2>
        <p className="mt-2 text-center text-muted-foreground">One-time payment · Digital PDF guide + members app · No subscription</p>
        <ul className="mx-auto my-6 max-w-sm space-y-3 text-sm">
          <li className="flex items-center gap-3"><BookOpen className="h-5 w-5 shrink-0 text-primary" />40 prayers for your daily devotional practice</li>
          <li className="flex items-center gap-3"><Gift className="h-5 w-5 shrink-0 text-primary" />{KIT_BONUSES.length} free bonus guides: {KIT_BONUSES.map((b) => b.title).join(", ")}</li>
          <li className="flex items-center gap-3"><Smartphone className="h-5 w-5 shrink-0 text-primary" />Members app: {APP_FEATURES.slice(0, 4).map((f) => f.title).join(", ")} and more</li>
          <li className="flex items-center gap-3"><ArrowRight className="h-5 w-5 shrink-0 text-primary" />Download link delivered after payment approval</li>
          <li className="flex items-center gap-3"><ShieldCheck className="h-5 w-5 shrink-0 text-primary" />30-day money-back guarantee</li>
        </ul>
        <Button asChild className="h-auto min-h-12 w-full whitespace-normal px-4 py-4 text-base">
          <a href={checkout}>Choose the $47 prayer plan <ArrowRight /></a>
        </Button>
        <section className="mt-9 border-t border-border pt-6">
          <h2 className="text-xl font-bold">Having trouble paying?</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">If your payment was declined, check the message from your bank. Confirm any verification request in your banking app, or contact your bank before trying again. Another card may be an option. A lower price does not guarantee approval.</p>
          <p className="mt-3 text-sm text-muted-foreground">If you see a pending charge, contact support before making another payment.</p>
          <Button variant="link" asChild className="mt-3 h-auto px-0"><a href="/support">Contact support</a></Button>
        </section>
        <Button variant="ghost" className="mt-5 h-auto w-full whitespace-normal" onClick={() => {
          if (window.history.length > 1) window.history.back();
          else window.location.replace("/quiz");
        }}>No thanks, continue back</Button>
        <footer className="mt-8 flex flex-wrap justify-center gap-4 text-xs text-muted-foreground">
          <a href="/refund" className="underline">Refund policy</a><a href="/terms" className="underline">Terms</a><a href="/privacy" className="underline">Privacy</a>
        </footer>
      </main>
    </div>
  );
}