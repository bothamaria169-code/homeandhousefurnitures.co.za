# Home and House Furnitures

A deal-driven furniture marketplace: flash sales, coupons, a prize wheel, daily check-ins, and a checkout with delivery or collection. Built mobile-first with Next.js 14, TypeScript, Tailwind, Supabase and Stripe.

## Run it

You need Node 22.13 or newer. No accounts or API keys are required.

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
| `npm run db:seed` | Fills Supabase with the categories and the coupons |
| `npm run check:images` | Confirms every product photo still loads |

## The admin

Set `ADMIN_PASSWORD` (12 or more characters) and open `/admin`.

| Page | What it does |
| --- | --- |
| Products | Name, category, price, photos, colours, sizes, stock. Show or hide each one |
| Inbox | Quote requests and messages, with email, call and WhatsApp buttons |
| Settings | Contact details, collection address and hours, delivery areas and charges, returns policy |

The samples and the preview notice disappear once settings are saved **and** one product with a photo is showing. Until a payment method is connected, shoppers then send their cart as a quote request. Coupons, coins, the wheel and referrals switch off too, because they give away money the owner has not agreed to.

Everything is stored in `DATA_DIR`: one SQLite file and a photo folder. Back up that folder.

## Go live

Follow [deploy/README.md](deploy/README.md). Add `SMTP2GO_API_KEY` and `EMAIL_FROM` to have quote requests and messages emailed as well.

**Optional: Supabase and Stripe.** The code also supports Supabase (accounts, saved orders) with Stripe payments. Run `supabase/migrations/0001_init.sql` and `npm run db:seed`, then set the keys in `.env.example`. Products then come from Supabase and not from the admin. Stripe stays off without Supabase. As far as we know Stripe does not open accounts for South African businesses, so check before relying on it.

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
- `lib/catalog.ts` reads Supabase if configured, then the admin's products, else the samples. Pages don't know which.
- `lib/db.ts` is the shop's own database, `lib/shop.ts` decides what is live, and `lib/admin-auth.ts` guards the admin.

## Real or simulated?

| Works for real | Needs keys | Simulated (search for `TODO(production)`) |
| --- | --- | --- |
| Search, filters, sorting, infinite scroll | Card, Apple Pay and Google Pay (Stripe) | Coins, streaks and the wheel: stored in the browser, so a shopper can edit them |
| Cart, bundles, coupons, free-shipping maths | Saved orders, stock updates, coupon limits (Supabase) | Referrals: no email is sent and no R200 is granted |
| Server-side re-pricing and stock checks | Google, Facebook and email-link sign-in (Supabase) | |
| Order form checks, postal code to province | Guest order tracking across devices, order confirmation emails (SMTP2GO) | Tracking progress on demo orders |
| Wishlist and recently viewed (this browser) | Cloudinary images | |

Not built: shipping update emails, writing a review, product video, street-address suggestions, VAT invoices, and shipping outside South Africa.

## Before you sell to real people

Urgency only stays legal while it is true, so the store ties it to data:

- Timers are real deadlines. When `flash_ends_at` passes, the price returns to `base_price`. (The demo catalogue rolls its windows over so there is always something to see.)
- "Only 4 left" comes from `stock`. "Items sold" adds up `sold_count`. Badges come from product data.
- Reviews, ratings and sold counts start at zero and only come from real orders.
- `base_price` is shown crossed out, so it must be a price you really charged.
- Prices are in rand and shown as the final price, so include VAT if you are registered.
- The Terms and Privacy pages are starter text. Have a lawyer review them.

## Design notes

- White text on `#FF6A00` has a contrast of only 2.9:1, below WCAG AA. Orange buttons therefore use dark text, and orange or red text on white uses a darker shade. The tokens are in `tailwind.config.ts`.
- Photos come from Unsplash. Each one is matched to its product by hand in `src/data/products.ts`. Where there is no photo, or one fails to load, the store draws a simple illustration.
- Next.js 14 was requested. It no longer gets regular updates, so plan a move to a current version before a serious launch.
