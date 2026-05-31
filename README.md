# Influencer ROI Dashboard

**Strictly Boring — Tech Lead AI Solutions · Test Case · Job ID 16236376**

A working prototype that answers: *Which influencer collaborations generate revenue, what are their return rates, and which ones are worth continuing?*

---

## Requirements checklist

| # | Requirement | Status |
|---|-------------|--------|
| 1 | Shopify Development Store setup guide | [SHOPIFY_SETUP.md](./SHOPIFY_SETUP.md) |
| 2 | Test data: ~8,000 orders/month, 30 influencers, return tags | `npm run generate:mock` → `data/mock-orders.json` |
| 3 | Working dashboard (local + deployable) | Next.js app at `/` |
| 4 | Architecture explanation | [ARCHITECTURE.md](./ARCHITECTURE.md) |
| 5 | AI tools explanation | [AI_TOOLS.md](./AI_TOOLS.md) |

---

## Quick start (30 seconds — no Shopify account needed)

```bash
npm install
npm run generate:mock
npm run dev
```

Open **http://localhost:3000**

Verify everything:

```bash
npm run verify
npm run build
```

---

## Live Shopify mode

See **[SHOPIFY_SETUP.md](./SHOPIFY_SETUP.md)** for Partner account + dev store setup.

```bash
cp .env.example .env.local
# fill in SHOPIFY_STORE_DOMAIN + SHOPIFY_ADMIN_API_TOKEN

npm run shopify:seed    # 30 codes + test orders
npm run shopify:sync    # pull orders → data/synced-orders.json
USE_MOCK_DATA=false npm run dev
```

---

## Dashboard KPIs

| Metric | How it's calculated |
|--------|---------------------|
| **Revenue per influencer** | Sum of order totals where discount code matches (SARAH15, ALEX10, …) |
| **Return rate** | Orders tagged `returned` or `partially returned` ÷ total orders per code |
| **Recommendation** | Scale / Keep / Review / Pause — auditable rules based on net revenue + volume + returns |
| **Meta ads** | ~35% of orders tagged `meta_ads` (same discount codes, as in the scenario) |

---

## API

```bash
curl http://localhost:3000/api/metrics
```

Returns JSON summary + per-influencer metrics.

---

## Deploy (Vercel)

```bash
npm run build
# or connect repo to Vercel — vercel.json sets USE_MOCK_DATA=true
```

Mock data is committed so reviewers can run without setup.

---

## Project structure

```
scripts/
  generate-mock-data.ts   # 8,000 orders, 30 codes, reproducible seed
  seed-shopify.ts         # Dev store: discount codes + bulk orders
  sync-orders.ts          # Shopify Admin API → JSON cache
  verify.ts               # Automated requirement checks
src/
  app/                    # Next.js dashboard + /api/metrics
  lib/analytics.ts        # KPI logic (pure, testable)
  lib/shopify.ts          # Admin API client
  lib/db.ts               # Data loader
data/
  mock-orders.json        # Generated test dataset
```

---

Built by **Devesh Thotakura** · [deveshthotakura26@gmail.com](mailto:deveshthotakura26@gmail.com)
