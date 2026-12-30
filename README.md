# Home and House Furnitures

A deal-driven furniture marketplace: flash sales, coupons, a prize wheel, daily check-ins, and a checkout with delivery or collection. Built mobile-first with Next.js 14, TypeScript, Tailwind, Supabase and Stripe.

## Run it

You need Node 18.17 or newer. No accounts or API keys are required.

```bash
npm install
```

```bash
npm run dev
```

Open http://localhost:3000. Without keys the store runs in **preview mode**: sample products behind a notice on every page, simulated payments, and accounts that live in your browser.

| Command | What it does |
| --- | --- |
| `npm run build` then `npm start` | Production build |
| `npm run typecheck`, `npm run lint`, `npm test` | Checks (pricing, catalogue and address tests) |
| `npm run db:seed` | Fills Supabase with the 10 categories and the coupons |
| `npm run check:images` | Confirms every product photo still loads |

## Go live

1. **Name it.** Set the support email, social links and `collectionPoint` (address and hours) in `src/lib/site.ts`. Paid orders can only choose collection once that address is set. The name is there too, with the wordmark in `Logo` (`src/components/layout/header.tsx`), and `src/app/icon.svg`.
2. **Supabase.** Create a project, copy `.env.example` to `.env.local` and fill in the three Supabase keys. Run `supabase/migrations/0001_init.sql` in the SQL editor.
3. **Products.** Run `npm run db:seed` for categories and coupons, then add your own products, photos, prices and stock in the `products` and `variants` tables.
4. **Sign-in.** In Supabase, open Authentication, turn on Google and Facebook, and add `https://YOUR-DOMAIN/auth/callback` as a redirect URL. Email sign-in links work without extra setup.
5. **Stripe.** Check first that Stripe offers accounts in your country. If not, the checkout needs a local provider such as PayFast or Paystack. Add `STRIPE_SECRET_KEY`. Create a webhook to `https://YOUR-DOMAIN/api/webhooks/stripe` for `checkout.session.completed` and `checkout.session.async_payment_succeeded`, then set `STRIPE_WEBHOOK_SECRET`. Turn on Apple Pay and Google Pay in the Stripe dashboard.
6. **Email.** Add `SMTP2GO_API_KEY`, `EMAIL_FROM` and `SUPPORT_EMAIL` for order confirmations, quote requests and the support form. Quote requests go to `SUPPORT_EMAIL`, and the form says it is off until that is set. In Supabase, enter the same SMTP2GO account under Authentication > SMTP so sign-in links use it too.
7. **Deploy.** For your own server, follow [deploy/README.md](deploy/README.md). Or import the repo into Vercel (or any Node host), add the same variables, and set `NEXT_PUBLIC_SITE_URL` to your domain.

Stripe stays off until Supabase is set up, so sample products can never be charged for.

Test the webhook locally:

```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

## Structure

```
src/
  app/            pages, API routes, sitemap, robots, share image
    api/          products, coupons, checkout, orders, Stripe webhook
  components/     ui (shadcn-style), layout, home, shop, pdp, product, cart, checkout, rewards, account
  data/           demo catalogue: products, categories, coupons, photo ids
  lib/            pricing, catalogue access, checkout, Supabase and Stripe clients, types
  store/          Zustand stores: cart, shopper, open panel
supabase/         SQL schema, order functions, row level security
scripts/          seed and image check
tests/            unit tests
```

- `lib/pricing.ts` does all cart maths, in the browser and again on the server.
- `lib/catalog.ts` reads Supabase if configured, else the demo data. Pages don't know which.

## Real or simulated?

| Works for real | Needs keys | Simulated (search for `TODO(production)`) |
| --- | --- | --- |
| Search, filters, sorting, infinite scroll | Card, Apple Pay and Google Pay (Stripe) | Coins, streaks and the wheel: stored in the browser, so a shopper can edit them |
| Cart, bundles, coupons, free-shipping maths | Saved orders, stock updates, coupon limits (Supabase) | Referrals: no email is sent and no R200 is granted |
| Server-side re-pricing and stock checks | Google, Facebook and email-link sign-in (Supabase) | |
| Order form checks, postal code to province | Guest order tracking across devices, order confirmation emails (SMTP2GO) | Tracking progress on demo orders |
| Wishlist and recently viewed (this browser) | Cloudinary images | |

Not built: shipping update emails, an admin screen, writing a review, product video, street-address suggestions, VAT invoices, and shipping outside South Africa.

## Before you sell to real people

Urgency only stays legal while it is true, so the store ties it to data:

- Timers are real deadlines. When `flash_ends_at` passes, the price returns to `base_price`. (The demo catalogue rolls its windows over so there is always something to see.)
- "Only 4 left" comes from `stock`. "Items sold" adds up `sold_count`. Badges come from product data.
- Reviews, ratings and sold counts start at zero and only come from real orders.
- `base_price` is shown crossed out, so it must be a price you really charged.
- Prices are in rand and shown as the final price, so include VAT if you are registered.
- The returns page promises free returns for 30 days. Change it if you can't keep that.
- The Terms, Privacy and Returns pages are starter text. Have a lawyer review them.

## Design notes

- White text on `#FF6A00` has a contrast of only 2.9:1, below WCAG AA. Orange buttons therefore use dark text, and orange or red text on white uses a darker shade. The tokens are in `tailwind.config.ts`.
- Photos come from Unsplash. Each one is matched to its product by hand in `src/data/products.ts`. Where there is no photo, or one fails to load, the store draws a simple illustration.
- Next.js 14 was requested. It no longer gets regular updates, so plan a move to a current version before a serious launch.
