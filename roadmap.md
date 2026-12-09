# Offer kits
- [x] Present each tier as a complete kit with a free devotional bonus, delivered by email and on the confirmation page.
- [x] Add the two new bonus guides and highlight what the members app includes on every kit, with delivery and tests.
- [x] Enlarge the kits to 60 / 120 / 180 / 240 prayers, with the new prayers written and delivered in the files and the app reader.
- [ ] Rename the four products in Mundpay with the new kit names (60 / 120 / 180 / 240 Sacred Prayers) — waiting on the user (no Mundpay access from here).

# Back redirect recovery
- [x] Highlight possible bank decline or purchase hesitation and switch recovery to the existing $47 prayer tier.
- [x] Add one-time offer exit and checkout-return recovery with attribution preserved.
- [x] Test the starter checkout and verify Back remains usable on desktop and mobile (external checkout simulated; no real payment submitted).

# Quiz reference matching
- [x] Match the quiz entrance, name field, spacing, and reward wording to the reference.
- [x] Verify the complete quiz and offer handoff on desktop and mobile.

# Mundpay checkout setup
- [x] Insert the six supplied checkout links and add mapping tests.
- [x] Verify checkout redirects with campaign parameters.
- [x] Configure the 7 Holy Seals checkout with the supplied Mundpay link and test its mapping.
# Mundpay purchase seal
- [x] Install the supplied seal globally and in standalone quiz entries without iframe duplication.
- [x] Verify seal, support modal, and legal links on desktop and mobile.

# Mundpay sales webhook
- [x] Replace the unconfirmed orders API requirement with authenticated postback processing and validation.
- [x] Test authorized and unauthorized delivery paths (mocked services); confirm the live endpoint fails closed before activation.
- [ ] Activate real delivery — waiting for the shared secret to be saved and added to the Mundpay postback URL, then publication and a real payment test.

# Mundpay automatic recovery
- [x] Add authenticated refused/abandoned recovery with exact product links and attribution, without purchase events.
- [x] Add durable duplicate suppression and close recovery on paid/refunded/chargeback/canceled events.
- [x] Test recovery and paid-delivery regressions (71 automated tests; no real provider event).
- [ ] Activate recovery — requires the shared token in Secrets and the Mundpay URL, enabling refused/abandoned events, publication and a real provider event.
