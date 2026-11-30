# Infiesta — platform plan (vendor side first)

How the marketplace makes money, how bookings and reviews work, and why. Written from
market research done in November 2026. Prices are launch proposals: change them in
`server/src/config/plans.js` and run `npm run db:migrate` in `server/`.

## 1. What the market looks like

| Platform | How vendors pay | What vendors complain about |
|---|---|---|
| WedMeGood | Prepaid premium listing, no public rate card. Vendors report ₹50,000–₹85,000 for 6–12 months, non-refundable. | Leads shared with many vendors, fake leads, no refunds. Vendor app is rated about 2.9 on Play. |
| WeddingWire India | Free storefront + premium sold on a sales call. | 12-month lock-in, renewal hikes, leads that never reply. |
| Justdial | Prepaid packages with auto-debit (reports of ₹24,000 to ₹56,000 a quarter). | Fake or unreachable leads, debits after cancelling. |
| Sulekha | Prepaid lead packs, roughly ₹390 per lead. | Unreachable leads, refund disputes. |
| Urban Company | 20–25% commission per job. | Take rate is too high. |

Sources are mostly vendor complaints and competitor blogs because no Indian competitor
publishes a rate card, so treat the rupee figures as indicative. Customers pay nothing on
any of the listing platforms.

Other facts that shaped the design:

- Availability is the top frustration with venues (WedMeGood 2025–26 report), and
  incumbents are enquiry-only: none locks a date.
- Demand bunches on a few dozen muhurat dates (about 52 lakh weddings expected between
  21 Nov and 15 Dec 2026, CAIT estimate) and almost disappears in August–October.
- A government standard for online reviews exists (IS 19000:2022). It is voluntary today;
  a mandatory order was drafted in 2024. We could not confirm it has been notified.

## 2. Where we are different

1. **Leads are exclusive.** A customer who enquires with a vendor is never resold.
2. **See first, pay to unlock.** Vendors see date, guests, budget and area for free and
   spend an unlock only on leads they want. Competitors charge before the vendor knows anything.
3. **Bad leads are returned.** Report within 7 days; an admin approves and the unlock comes back.
4. **Published monthly prices, no lock-in.**
5. **Real date locking.** Capacity-aware calendar, instant booking, waitlist.
6. **Reviews only from completed bookings.**

## 3. Vendor plans

| Plan | Price / month | Price / year | Lead unlocks / month | Main extras |
|---|---|---|---|---|
| Starter | Free | Free | 5 | Listing, calendar, 15 photos |
| Growth | ₹999 | ₹9,990 | 30 | Instant booking, search boost, full analytics |
| Pro | ₹2,499 | ₹24,990 | 100 | Featured placement, muhurat-date alerts |
| Elite | ₹5,999 | ₹59,990 | 400 | Top placement, account manager |

- All prices + 18% GST.
- Every new vendor gets **180 days of Growth free** (the launch offer that already
  appeared in the portal). After that they drop to Starter unless they pay.
- **Lead packs** when the monthly quota runs out: 10 for ₹990, 25 for ₹2,250, 60 for ₹4,800
  (₹80–99 per lead against Sulekha's ~₹390).
- Quotas reset on the 1st of each month (India time). Unused unlocks do not carry over;
  purchased credits do.

**Customers:** free to browse, enquire and book. A convenience fee (2% of the advance,
capped at ₹499) is defined in config but switched off until online advance payments launch.

**Commission:** 0% at launch. This is deliberate: while customer money goes directly to the
vendor, the platform is not an "e-commerce operator collecting consideration", so GST TCS
(sec. 52) and income-tax TDS (sec. 194-O) do not apply. The day we collect advances on the
vendor's behalf, both apply. **Confirm with a CA before switching payments on.**

## 4. Two customers, one date

Each vendor sets, in *Listing & Booking Rules*:

- **Bookings per date** — a caterer with three teams enters 3; a lawn enters 1.
- **Slots** — whole day, or morning and evening sold separately.
- **Booking mode**
  - *Approve each request* (default): everyone who asks goes into a queue in arrival
    order. The vendor accepts one. When the last seat is taken, everyone else moves to the
    **waitlist** automatically and is told. If the vendor does not answer within their
    response time (default 24 h) the request expires.
  - *Instant booking* (Growth and above): the first customer to book a free date is
    confirmed immediately. The rest are told the date is gone and can join the waitlist.
- If a confirmed booking is cancelled, the oldest waitlisted customer is put back in front
  of the vendor.

Two people pressing "Book now" in the same millisecond are processed one after the other
(a per-vendor, per-date database lock), and a unique index on the date's seats makes a
double booking impossible even if the application has a bug. This is covered by automated
tests (`cd server && npm test`): ten simultaneous bookings, one winner.

Not built yet: holding a date for 15 minutes while the customer pays an advance. That
needs the payment gateway.

## 5. Reviews that cannot be faked cheaply

A review is accepted only when all of these are true:

- the reviewer is the customer on the booking, and not the vendor;
- the booking was made on the platform (offline bookings the vendor types in never qualify);
- it is completed, and a vendor can only mark it completed on or after the event date;
- it is within 60 days of the event; one review per booking.

Reviews that look suspicious are saved but **held** and do not affect the rating until an
admin clears them: same network as the vendor, same phone or email as the vendor, an
account created just to book, a booking completed within a day, copy-pasted text, or a
burst of reviews. Vendors can reply to and report a review, but cannot remove one.

Ranking uses a weighted average, so two 5-star reviews do not outrank fifty 4.8-star ones.

What this does not stop: a vendor who pays a real friend to make a real booking months
ahead. Requiring an on-platform advance payment before a review counts as "paid booking"
closes most of that gap, and the field for it already exists.

## 6. Running the platform

- **Admin console:** `/admin` on the vendor site. Create the first admin with
  `cd server && npm run admin:create -- you@company.com "A-long-password" "Your Name"`.
  Admins cannot be created through signup. The console covers vendor verification
  (documents, approve or send back with a note), held and reported reviews, and bad-lead reports.
- **Verification:** unsubmitted -> pending (documents uploaded) -> verified or sent back.
  The vendor is told by notification and email either way.
- **Notifications:** new leads, booking requests, confirmations and verification results go
  to the in-app list and to email (sent by the server once a minute; vendors can switch
  booking emails off in Settings).
- **Deploying:** set `VITE_API_URL` for the site build and copy `server/.env.example`.
  Run `npm run db:migrate` on every release.

## 7. Still to do before public launch

- Razorpay keys (`RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`) — plan purchase is coded and
  signature-verified but has only been exercised up to the "payments not configured" response.
- Phone OTP for customers, so every lead has a verified number.
- SMS / WhatsApp notifications (email and in-app are done).
- Password reset by email.
- Customer app and website.
- Legal: terms, refund policy, and a CA's sign-off on GST, TCS and TDS.
