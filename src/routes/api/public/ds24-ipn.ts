import { createFileRoute } from "@tanstack/react-router";
import { handleDs24Ipn } from "@/lib/ds24-ipn.server";

export const Route = createFileRoute("/api/public/ds24-ipn")({
  server: {
    handlers: {
      POST: async ({ request }) => handleDs24Ipn(request),
    },
  },
});
