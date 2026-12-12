import { pageMeta } from "@/lib/seo";
import { createFileRoute } from "@tanstack/react-router";
import { CheckoutHandoff } from "@/components/CheckoutHandoff";

export const Route = createFileRoute("/checkout")({
  component: CheckoutHandoff,
  head: () => ({
    meta: [
      ...pageMeta({ title: "Seed of Faith — Secure Mundpay Checkout", description: "Continue to the secure Mundpay checkout for your Seed of Faith guide.", path: "/checkout" }),
      { name: "referrer", content: "no-referrer" },
      { name: "viewport", content: "width=device-width, initial-scale=1.0" },
    ],
  }),
});
