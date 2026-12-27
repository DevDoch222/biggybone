# BiggyBone PetHub

Marketing site + booking flow for a pet boarding service. Next.js 16 (App Router, Cache Components), Tailwind CSS v4, Framer Motion.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

## Pages
| Route | What it does |
| --- | --- |
| `/` | Hero, services, trust marquee, promos, latest guests, how it works, suites, stats, testimonials, FAQ, CTA |
| `/services`, `/services/[slug]` | All services + detail page per service (static params) |
| `/pricing` | Daily rates per pet (dogs by size, cats, rabbits, hamsters; our food vs own food), dog size guide, what's included, booking terms, admission requirements |
| `/gallery` | Filterable photo grid with keyboard-navigable lightbox |
| `/about`, `/faq`, `/contact` | Story/team, accordion FAQ, validated contact form |
| `/book` | 4-step booking wizard: several pets per booking, food option, live total, 70% deposit and balance (`?pet=dog-medium` preselects a category) |
| `/bookings` | Bookings saved on this device: cancel / remove, confirm on WhatsApp |
| `/shop`, `/shop/[slug]` | Pet accessories shop (products from Supabase) |
| `/cart` | Cart + checkout (pay on delivery / pickup), order sent on WhatsApp |
| `/admin` | Staff dashboard: bookings, orders, inventory, messages, subscribers, staff, activity log |

## Where to change things
- **Content** (services, suites, FAQs, testimonials, contact info): `src/lib/data.ts`
- **Images** (Unsplash): `src/lib/images.ts`
- **Price list, size guide, terms, admission rules**: `src/lib/rates.ts`
- **Price calculation**: `src/lib/pricing.ts` (shared by UI and API, so the server recomputes totals)
- **Brand colours / fonts**: `@theme` block in `src/app/globals.css`

## Admin & database setup
The site works without a database (shop shows "restocking", forms fall back to WhatsApp), but bookings, orders, inventory and the admin need Supabase.

1. Create a free project at [supabase.com](https://supabase.com).
2. In **SQL Editor**, run every file in `supabase/migrations/` in order (`0001_init.sql` → `0004_reviews.sql`), then `supabase/seed.sql` (sample products).
3. Copy `.env.example` to `.env.local` and fill in the values from **Project Settings → API**:
   - `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (secret: server only, never commit it)
4. Create the first owner account:
   ```bash
   npm run create-owner -- you@example.com "a-strong-password" "Your Name"
   ```
5. Sign in at `/admin/login`. Owners can add staff under **Staff** (roles: owner / staff).
6. On Vercel, add the same three environment variables under **Settings → Environment Variables**, then redeploy.

### WhatsApp
Click-to-chat links (`wa.me`) to the business number in `site.whatsapp` (`src/lib/data.ts`). Customers send their booking/order as a pre-filled message after submitting; staff message customers from booking/order pages with ready-made templates.

### Roles
- **staff**: bookings, orders, products & stock, messages, subscribers
- **owner**: everything above + revenue figures, deleting products, staff accounts, activity log
