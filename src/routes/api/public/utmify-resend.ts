import { createFileRoute } from "@tanstack/react-router";
import { recordMundpayDispatch } from "@/lib/mundpay-dispatch-log.server";
import { sendUtmifyOrder } from "@/lib/utmify-order";
import {
  authorizeUtmifyResend,
  buildUtmifyResendOrder,
  UTMIFY_RESEND_NOTE,
  UTMIFY_RESEND_ORDER_ID,
} from "@/lib/utmify-resend";

const UNAUTHORIZED = () => new Response("Unauthorized", { status: 401 });

async function denyUnlessAuthorized(request: Request): Promise<Response | null> {
  return (await authorizeUtmifyResend(request)) ? null : UNAUTHORIZED();
}

/**
 * Temporary, tightly scoped UTMify upsert for one paid Mundpay order.
 * Does not send Meta CAPI, Brevo email, or touch recovery state.
 */
export const Route = createFileRoute("/api/public/utmify-resend")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const denied = await denyUnlessAuthorized(request);
        return denied ?? new Response("Method Not Allowed", { status: 405 });
      },
      POST: async ({ request }) => {
        const denied = await denyUnlessAuthorized(request);
        if (denied) return denied;

        const utmifyToken = process.env["UTMIFY_API_TOKEN"];
        if (!utmifyToken) {
          console.error("[utmify-resend] UTMify skipped: UTMIFY_API_TOKEN is not set");
          await recordMundpayDispatch({
            orderId: UTMIFY_RESEND_ORDER_ID,
            channel: "utmify",
            ok: false,
            message: `UTMIFY_API_TOKEN is not set; ${UTMIFY_RESEND_NOTE}`,
          });
          return Response.json({ status: "failed", httpStatus: null });
        }

        try {
          const order = buildUtmifyResendOrder();
          const r = await sendUtmifyOrder(utmifyToken, order);
          if (!r.ok) console.error(`[utmify-resend] UTMify failed [${r.status}]`);
          await recordMundpayDispatch({
            orderId: UTMIFY_RESEND_ORDER_ID,
            channel: "utmify",
            ok: r.ok,
            statusCode: r.status,
            message: `${r.ok ? "sent" : r.body.slice(0, 240)}; ${UTMIFY_RESEND_NOTE}`,
          });
          return Response.json({ status: r.ok ? "sent" : "failed", httpStatus: r.status });
        } catch (error) {
          const message = error instanceof Error ? error.message : "Unknown failure";
          console.error("[utmify-resend] UTMify error", message);
          await recordMundpayDispatch({
            orderId: UTMIFY_RESEND_ORDER_ID,
            channel: "utmify",
            ok: false,
            message: `${message}; ${UTMIFY_RESEND_NOTE}`,
          });
          return Response.json({ status: "failed", httpStatus: null });
        }
      },
    },
  },
});
