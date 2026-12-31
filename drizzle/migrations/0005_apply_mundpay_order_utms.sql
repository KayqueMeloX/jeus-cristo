CREATE TABLE IF NOT EXISTS public.mundpay_order_utms (
  order_id text PRIMARY KEY CHECK (length(order_id) BETWEEN 1 AND 100),
  email text NOT NULL CHECK (length(email) BETWEEN 3 AND 320),
  status text,
  utm_source text,
  utm_campaign text,
  utm_medium text,
  utm_content text,
  utm_term text,
  src text,
  sck text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS mundpay_order_utms_email_updated_idx ON public.mundpay_order_utms (email, updated_at DESC);
GRANT ALL ON public.mundpay_order_utms TO service_role;
REVOKE ALL ON public.mundpay_order_utms FROM PUBLIC, anon, authenticated;
ALTER TABLE public.mundpay_order_utms ENABLE ROW LEVEL SECURITY;
COMMENT ON TABLE public.mundpay_order_utms IS 'UTMs captured from every Mundpay webhook so a later untracked paid order can reuse the buyer''s recent attribution. Server only: no public policies.';