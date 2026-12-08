# Kridomsports - Project Status

Store: **Kridomsports** | Market: India | Currency: INR | Gateway: Razorpay (test mode first)

## Phase checklist
- [x] Phase 1 - Reference audit (partial: metadata only), PRD, sitemap, journeys, acceptance criteria
- [x] Phase 2 - Architecture, ERD, security model, API contracts, env reference (docs only)
- [x] Phase 3 - Design system, tokens, wireframes, user flows, page specs (docs and tokens only)
- [~] Phase 4 - Repo scaffold, env validation, Prisma schema, migrations, seed, auth
- [~] Phase 5 - Shared UI, storefront, search, categories, product pages
- [~] Phase 6 - Cart, inventory, checkout, Razorpay test integration, order lifecycle
- [~] Phase 7 - Account, WhatsApp, email, tracking
- [~] Phase 8 - Admin dashboard
- [~] Phase 9 - Tests written; only pure-logic unit checks executed (stand-in runner). Rest not run.
- [~] Phase 10 - README, deploy docs, CI workflows written; production build NOT yet run

## Verified so far
Only 36 pure-logic checks executed (pricing, coupons, state machine, permissions, money, WhatsApp, HMAC) via a stand-in runner. Nothing has been installed, type-checked, migrated, built or run end to end (no network in the sandbox).
`[~]` = code written, unverified. See README 'Verification status' and 'Remaining work'.

## Decisions (defaults, change if needed)
| Topic | Decision |
|---|---|
| Money | Integer paise (`Int`), never floats |
| Auth | Auth.js v5 credentials, JWT sessions (id only), bcryptjs cost 12 (see docs/09) |
| Guest checkout | On (config flag) |
| COD | Off (config flag) |
| Reservation window | 30 minutes (config) |
| Storage / Email | Supabase Storage / Resend behind interfaces |
| Order status change | Phase 1 `PAID` is renamed `CONFIRMED` (covers paid or COD) |
| Architecture | Modular monolith, Next.js App Router |

## Open items
- Reference site visuals not inspected (send screenshots if you want closer fidelity)
- Razorpay account and KYC, Supabase/Neon, Resend, domain: manual setup by owner
