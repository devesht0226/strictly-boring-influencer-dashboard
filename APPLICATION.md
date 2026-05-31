# Strictly Boring — Tech Lead AI Solutions

**Devesh Thotakura**  
[deveshthotakura26@gmail.com](mailto:deveshthotakura26@gmail.com) · [LinkedIn](https://linkedin.com/in/devesh-thotakura-775b7425a) · [GitHub](https://github.com/devesht0226/Predictops)

Mannheim · Job ID **16236376**

---

## Solution link

**Repo:** https://github.com/devesht0226/strictly-boring-influencer-dashboard

**Reviewer quick start:**

```bash
git clone https://github.com/devesht0226/strictly-boring-influencer-dashboard.git
cd strictly-boring-influencer-dashboard
npm install
npm run generate:mock
npm run dev
# → http://localhost:3000
```

**Automated verification:**

```bash
npm run verify   # checks all test-case data requirements
npm run build    # generate + verify + production build
```

---

## Test case — complete deliverables

| Requirement | Delivered |
|-------------|-----------|
| Shopify Development Store | [SHOPIFY_SETUP.md](./SHOPIFY_SETUP.md) |
| Test data (~8k orders, 30 influencers, returns) | `data/mock-orders.json` + `npm run shopify:seed` |
| Working dashboard prototype | Next.js — revenue/influencer, return rate, recommendation tiers |
| Architecture decisions | [ARCHITECTURE.md](./ARCHITECTURE.md) |
| AI tools used | [AI_TOOLS.md](./AI_TOOLS.md) |

---

## What the dashboard answers

1. **Revenue per influencer** — gross and net (after estimated return loss)
2. **Return rate per influencer** — from Shopify tags (`returned`, `partially returned`)
3. **Which collaborations are worthwhile** — Scale / Keep / Review / Pause tiers

Scenario details covered:
- ~8,000 orders/month
- 30 influencers with unique discount codes
- Meta ads sharing same codes (~35% of orders)
- Returns via order tags / note attributes

---

## Architecture (summary)

- **Next.js 14** — fullstack dashboard, deployable demo
- **Shopify Admin API** — source of truth for orders, codes, tags
- **JSON cache → Supabase in production** — matches Strictly Boring stack; zero infra locally
- **Pure analytics functions** — auditable KPI logic, easy to extend with Meta ad-spend

Full write-up: [ARCHITECTURE.md](./ARCHITECTURE.md)

---

## AI tools (summary)

- **Cursor + Claude** — scaffolding, Shopify API payloads, docs
- **Human control** — attribution model, return logic, tier thresholds, security

Full write-up: [AI_TOOLS.md](./AI_TOOLS.md)

---

*Happy to walk through the repo and architecture on a call.*
