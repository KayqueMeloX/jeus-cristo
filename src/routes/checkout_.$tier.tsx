import { pageMeta } from "@/lib/seo";
import { createFileRoute, getRouteApi, notFound } from "@tanstack/react-router";
import { CheckoutHandoff } from "@/components/CheckoutHandoff";
import { isFrontCheckoutTier } from "@/lib/checkout-path";

export const Route = createFileRoute("/checkout_/$tier")({
  beforeLoad: ({ params }) => {
    if (!isFrontCheckoutTier(params.tier)) throw notFound();
  },
  component: TierCheckout,
  head: ({ params }) => ({
    meta: [
      ...pageMeta({ title: `Seed of Faith — $${params.tier} Secure Checkout`, description: "Continue to the secure Mundpay checkout for your Seed of Faith guide.", path: `/checkout/${params.tier}` }),
      { name: "referrer", content: "no-referrer" },
      { name: "robots", content: "noindex" },
    ],
  }),
});

function TierCheckout() {
  const { tier } = getRouteApi("/checkout_/$tier").useParams();
  return <CheckoutHandoff tier={tier} />;
}
