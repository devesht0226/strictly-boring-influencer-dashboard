# Architecture decisions

## Problem framing

The client needs **attribution** (which discount code drove the order) and **quality** (how many came back). Returns live in Shopify as **order tags** or **note attributes** — not in a separate ERP for this prototype.

Core question: *Given orders + codes + return flags, which influencers are net-positive?*

---

## Tech stack

| Layer | Choice | Why |
|-------|--------|-----|
| Frontend | **Next.js 14** (App Router) + Tailwind | Fullstack in one repo; SSR for fast first paint; easy Vercel deploy for demo |
| Charts | **Recharts** | Lightweight, no D3 ceremony for a prototype |
| Data (prototype) | **JSON files** on disk | Zero infra for reviewers — `npm run dev` just works |
| Data (production path) | **Supabase Postgres** | Matches Strictly Boring stack; good for cached aggregates + RLS if client-facing |
| Source of truth | **Shopify Admin API** | Orders, discount codes, tags — already where e-commerce ops live |
| Sync | **Scheduled script** (cron / Cloud Function) | Pull orders incrementally; dashboard reads cache, not live API on every page load |
| Hosting (demo) | **Vercel** or **Cloud Run** | Vercel for mock demo; Cloud Run if sync worker + API colocated on GCP |

I did **not** use Supabase in the prototype to keep local setup friction at zero. The production migration is a straight insert from `sync-orders.ts` into a `orders` table — schema below.

---

## Data flow

```
Shopify Store (orders, discount_codes, tags)
        │
        ▼  sync job (every 15–60 min, or webhook-triggered)
   Normalized orders JSON / Supabase `orders`
        │
        ▼  pure analytics functions (src/lib/analytics.ts)
   Aggregates per influencer code
        │
        ▼
   Next.js dashboard (tables + charts)
```

### Attribution logic

- Primary key: **discount code on the order** (`SARAH15`, `ALEX10`, …).
- Meta ads using the same codes are **included** — indistinguishable in Shopify alone; in production you'd join Meta UTM/campaign data via a `source` column or separate ad-spend table.
- Orders without a discount code are excluded from influencer metrics (still useful for store totals elsewhere).

### Return logic

- `returned` tag → 100% revenue loss (simplified).
- `partially returned` tag → 50% revenue loss (configurable constant).
- Net revenue = gross − estimated return loss.

### “Worthwhile” score

Transparent rules, not a black-box ML model:

```
score = net_revenue × (1 − return_rate × 0.35)
```

Plus tier thresholds on volume + return rate → **Scale / Keep / Review / Pause**.

This is what I'd show the client first — auditable. ML comes later if they want predictive LTV.

---

## Production schema (Supabase)

```sql
create table influencers (
  code text primary key,
  name text not null,
  active boolean default true
);

create table orders (
  id text primary key,
  shopify_order_id bigint,
  discount_code text references influencers(code),
  total_price numeric not null,
  return_status text check (return_status in ('none','returned','partially_returned')),
  source text default 'influencer',
  created_at timestamptz not null
);

create index idx_orders_code on orders(discount_code);
create index idx_orders_created on orders(created_at);
```

Materialized view or nightly job for `influencer_metrics` if query volume grows.

---

## Why not a Shopify embedded app?

For **Strictly Boring's clients**, a standalone dashboard (or Looker/Metabase on Supabase) is often faster to ship and easier to white-label than App Store review cycles. A Shopify embedded app makes sense if the client lives inside Admin daily — I'd add Polaris + OAuth as phase 2.

---

## Scaling notes (~8k orders/month)

Trivial for this architecture. At 100k+/month:

- Incremental sync via `updated_at_min` + webhooks for returns tag changes
- Pre-aggregate in DB instead of computing on each request
- Optional: BigQuery export from Shopify for historical analysis

---

## Security

- Admin API token only in server-side env / sync worker — never in browser
- Supabase RLS if multi-tenant (one schema per client or `client_id` column)
- Read-only dashboard users via Supabase auth or Google Workspace SSO (fits your stack)
