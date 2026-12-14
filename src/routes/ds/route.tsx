import { Outlet, createFileRoute } from "@tanstack/react-router";

/** Layout for the Digistore24 funnel. It does not wrap the quiz, the offer, or Mundpay checkout. */
export const Route = createFileRoute("/ds")({
  head: () => ({
    meta: [{ name: "robots", content: "noindex, nofollow" }],
  }),
  component: DigistoreLayout,
});

function DigistoreLayout() {
  return <Outlet />;
}
