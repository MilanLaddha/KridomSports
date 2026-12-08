# Kridomsports: sports equipment e-commerce (India, INR, Razorpay)
 
Next.js 15 (App Router) · TypeScript strict · Tailwind CSS 3 · Prisma 6 + PostgreSQL · Auth.js v5 · Razorpay · Supabase Storage · Vitest · Playwright.

> **Honest status:** this repository was generated without network access. Nothing has been installed, compiled, migrated or run end to end yet. Only the pure business logic (pricing, coupons, order state machine, permissions, money, WhatsApp links, signature checks) was executed, with a stand-in test runner. Expect to fix a few type or runtime errors on first `npm run typecheck` / `npm run build`. See **Verification status** at the bottom.

## 1. Prerequisites (Windows / PowerShell)
| Need | Install |
|---|---|
| Node.js 20.9+ (22 LTS recommended) | `winget install OpenJS.NodeJS.LTS` then reopen PowerShell |
| Git | `winget install Git.Git` |
| PostgreSQL | Easiest: a free hosted DB (Supabase or Neon). Local alternative: `winget install PostgreSQL.PostgreSQL.16` |
| Accounts | Supabase (DB + file storage), Razorpay (test mode), Resend (email), Vercel (hosting), GitHub |

macOS/Linux: same steps; use `brew install node git` / your package manager, and `export VAR=value` instead of `$env:VAR="value"`.

## 2. Install
```powershell
cd kridomsports
npm install            # also generates package-lock.json: commit it
Copy-Item .env.example .env
```
Versions are pinned exactly in `package.json` (Next 15.1.6, React 19.0.0, Prisma 6.2.1, next-auth 5.0.0-beta.25, Tailwind 3.4.17, Zod 3.24.1, Vitest 2.1.8, Playwright 1.49.1). If `npm install` reports a peer-dependency conflict (most likely around `next-auth@beta` and React 19), run `npm install --legacy-peer-deps` and tell me the message.

## 3. Database
1. Create a Postgres database (Supabase: Project → Connect → copy the **pooled** string for `DATABASE_URL` and the **direct** string for `DIRECT_URL`; Neon similar).
2. Edit `.env`: `DATABASE_URL`, `DIRECT_URL`, and generate `AUTH_SECRET`:
   ```powershell
   [Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Maximum 256 }))
   ```
3. Create and apply the first migration (this generates `prisma/migrations/...`; commit that folder):
   ```powershell
   npx prisma validate
   npx prisma migrate dev --name init
   npm run db:seed        # sample categories, products, shipping policy, coupon WELCOME10
   ```
4. **Create the first admin** (no default account exists):
   ```powershell
   npm run admin:create   # prompts for email, name, password (min 12 chars)
   ```
   Later roles are assigned by a super admin in Admin → Customers and roles.

## 4. Run locally
```powershell
npm run dev       # http://localhost:3000
```
Defaults are safe for development: `PAYMENTS_MODE=mock` (a fake gateway with a "Simulate payment" panel; it still runs the real signature verification code) and `EMAIL_MODE=console` (emails print in the terminal). The app **refuses to start in production** with either mock mode.

Set `WHATSAPP_NUMBER` (digits with country code, e.g. `919876543210`) or set it later in Admin → Settings. With no number, WhatsApp buttons are hidden.

Put a real hero photograph at `public/hero.jpg`; until then the home hero shows a plain panel. Sample products use `public/placeholder.svg`: replace via Admin → Products.

## 5. Razorpay sandbox
1. Razorpay Dashboard → switch to **Test Mode** → Account & Settings → API Keys → generate. Put in `.env`:
   `PAYMENTS_MODE=razorpay`, `RAZORPAY_KEY_ID=rzp_test_...`, `RAZORPAY_KEY_SECRET=...`
2. Webhook: Dashboard → Webhooks → Add. URL `https://<public-url>/api/webhooks/razorpay`; choose a secret and put it in `RAZORPAY_WEBHOOK_SECRET`; tick `payment.captured`, `payment.failed`, `order.paid`, `refund.processed`.
3. Local webhook testing: expose localhost with a tunnel (`cloudflared tunnel --url http://localhost:3000` or `ngrok http 3000`) and use that URL in the dashboard.
4. Test payments with Razorpay's documented test cards/UPI IDs (see Razorpay docs "Test Card Details"). Orders are created with auto-capture (`payment_capture: 1`); keep your account's capture setting on automatic.
5. Test cases to run by hand: success; failed card then retry; closing the payment window then retry; success with the browser closed (webhook alone should confirm the order); the same webhook delivered twice from the dashboard "Resend" (no double stock deduction); refund from Admin → Order → Refund payment.

### Going live (checklist)
- [ ] Razorpay KYC and account activation completed (outside this app)
- [ ] Live keys (`rzp_live_...`) and a **new** live webhook secret set in the hosting provider's env, never in git
- [ ] `PAYMENTS_MODE=razorpay`, `EMAIL_MODE=resend`, `NODE_ENV=production`, `CRON_SECRET` set
- [ ] Live webhook registered on the production URL and a ₹1 live test purchase made and refunded
- [ ] Policies pages filled in (shipping, returns, privacy, terms) and reviewed by a qualified professional
- [ ] Backups enabled (below) and a restore tested

## 6. Email (Resend)
Create an account, verify your sending domain (DNS records), create an API key, set `EMAIL_MODE=resend`, `RESEND_API_KEY`, `EMAIL_FROM`. Emails sent: order confirmation, password reset. Failures are logged and never block an order.

## 7. Storage for product images (Supabase)
1. Storage → New bucket `product-media` → **Public** (images are public by design).
2. Set `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` (server only: never expose), `SUPABASE_STORAGE_BUCKET`.
3. In the bucket settings restrict allowed MIME types to `image/jpeg, image/png, image/webp` and file size to 5 MB (the app also validates, but the bucket should enforce it too).
4. Do not add public write policies. Uploads go through server-created signed URLs.
The signed-upload call follows Supabase's REST API but is **untested here**: if uploading fails, paste image URLs manually ("Add by URL") and send me the error.

## 8. Tests
```powershell
npm run typecheck
npm run lint
npm test                       # unit tests (no database needed)

# Integration tests need a DISPOSABLE database whose URL contains "test"
$env:TEST_DATABASE_URL="postgresql://USER:PASS@HOST:5432/kridom_test"
$env:DATABASE_URL=$env:TEST_DATABASE_URL; $env:DIRECT_URL=$env:TEST_DATABASE_URL
npx prisma migrate deploy
npm run test:integration       # stock concurrency, webhook idempotency, late payment, cancellation

# End-to-end (dev server starts automatically; needs seeded DB; mock payments)
npx playwright install chromium
npm run db:seed
npm run test:e2e
# optional admin e2e: $env:E2E_ADMIN_EMAIL="..."; $env:E2E_ADMIN_PASSWORD="..."
```
Never use production credentials in tests. The integration helper refuses to run unless the URL contains "test".

## 9. Deploy (Vercel + Supabase)
1. Push to GitHub (commit `package-lock.json` and `prisma/migrations`).
2. Vercel → Add New Project → import the repo. Framework: Next.js. Build command stays `npm run build` (runs `prisma generate`).
3. Add all environment variables from `.env.example` (production values). Set `NEXT_PUBLIC_SITE_URL` and `AUTH_URL` to your final https URL.
4. Apply migrations to the **production** database from your machine (never auto-run on build):
   ```powershell
   $env:DATABASE_URL="<production direct url>"; $env:DIRECT_URL="<production direct url>"
   npx prisma migrate deploy
   npm run db:seed          # optional: only for initial sample data; skip for a clean catalogue
   npm run admin:create
   ```
5. Domain: Vercel → Settings → Domains → add; set DNS as instructed; HTTPS certificates are automatic.
6. Reservation expiry job: in GitHub → Settings → Secrets add `SITE_URL` and `CRON_SECRET`; the workflow `.github/workflows/expire-reservations.yml` calls the endpoint every ~5 minutes (GitHub may delay scheduled runs). Without it, unpaid orders still expire when the next checkout happens, but stock stays held longer.
7. Register the production Razorpay webhook (section 5).

**Costs and limits:** Vercel Hobby is for non-commercial use: a business store should use a paid plan. Supabase free projects pause after inactivity and have small storage/backup limits. Resend, Upstash and Razorpay have their own free tiers and per-transaction fees. Check current pricing before launch.

## 10. Backups, recovery, rollback
- Enable daily backups on your DB provider (Supabase paid plans include daily backups/PITR; free plans do not: schedule `pg_dump` yourself).
- Restore drill: create a new DB, restore the dump, point a preview deployment at it, place a test order.
- App rollback: Vercel → Deployments → promote a previous deployment. Migrations are forward-only: write a new corrective migration rather than editing history, and back up before every `migrate deploy`.

## 11. Troubleshooting
| Symptom | Fix |
|---|---|
| `Invalid environment configuration` at startup | Read the listed variables; `.env` must exist and `AUTH_SECRET` must be 32+ chars. |
| `Can't reach database server` | Wrong URL or IP restrictions; use the **direct** URL for migrations. |
| `prisma migrate dev` complains about shadow database | Use a local Postgres or grant create-DB rights; or run `npx prisma migrate dev --name init --create-only` then `migrate deploy`. |
| Razorpay window never opens | Check `PAYMENTS_MODE`, keys are `rzp_test_`, and the browser console for CSP errors. |
| Order stays "Payment pending" after paying | Webhook not reaching the server or wrong `RAZORPAY_WEBHOOK_SECRET`. Check Dashboard → Webhooks → delivery log. |
| Images from Supabase don't show | `SUPABASE_URL` must be set at build time so `next.config.ts` whitelists the host. |
| Login says "Too many attempts" | Rate limit: 5 tries / 15 minutes per IP+email. |
| `Cannot find module '.prisma/client'` | Run `npx prisma generate`. |

## 12. WhatsApp
Floating button, product enquiry, cart enquiry and order-help links are plain `https://wa.me/<number>?text=<url-encoded>` click-to-chat links. They contain only product names, quantities, URLs and order numbers: never addresses, passwords or payment data. **Click-to-chat cannot send automatic messages.** Automated outbound messages (order updates) need the WhatsApp Business Platform API: a verified Meta business account, a dedicated number, approved message templates and a server integration. That is not included.

## 13. Project map
```
src/app            routes: (store) pages, admin/, api/, actions/ (server actions)
src/components     ui and storefront and admin components
src/modules        business logic by domain: pricing, inventory, orders, payments, checkout, cart, catalog, accounts, admin
src/lib            env, db, auth, permissions, rate limit, audit, adapters (payments, email, storage)
prisma/            schema.prisma, seed.ts
tests/             unit, integration, e2e
docs/              PRD, architecture, security, API contracts, design system, wireframes, page specs, diagrams (*.mmd)
```
Read `docs/09-implementation-notes.md` for where the code deliberately differs from the earlier design docs.

## Verification status (what was and was not checked)
| Item | Status |
|---|---|
| Pure logic tests (36 checks: pricing, coupons, order state machine, permissions, money, WhatsApp, HMAC signatures) | **Executed and passing** using a stand-in runner on Node 22 (not the real Vitest) |
| `npm install`, `prisma validate/migrate`, `tsc`, ESLint, `next build` | **Not run**: no network in the build sandbox |
| Integration tests (concurrency, webhook idempotency, late payment, cancellation) | **Written, not run** |
| Playwright e2e, accessibility audit, responsive checks, console-error sweep | **Written / not run** |
| Razorpay live or sandbox calls, Supabase upload, Resend | **Not exercised**: only the code paths exist |
| Mermaid diagrams | Not rendered/validated |

## Remaining work (known gaps)
Customer address book and saved addresses · wishlist page shows items but has no bulk actions · CSV export of orders/products · customer privacy masking for support role · two-factor auth for admins · automatic refund of "extra payment" cases · cart drawer · Postgres full-text search · automated accessibility scan (axe) in e2e · real photography and policy copy · GST invoice generation.
#   K r i d o m S p o r t s 
 
 
