# AI tools used during build

## Tools

| Tool | Role |
|------|------|
| **Cursor** | Primary IDE — multi-file edits, scaffolding, refactors |
| **Claude** (in Cursor) | Architecture drafts, Shopify API edge cases, copy for docs |

## Where AI helped

1. **Boilerplate speed** — Next.js layout, Tailwind config, Recharts chart shells. Saved ~30–45 min vs manual setup.
2. **Shopify Admin API** — Quick lookup of order fields, discount code creation payload shape, pagination with `since_id`.
3. **Documentation** — First drafts of README and architecture sections; I edited for accuracy and our actual file paths.

## Where I did NOT defer to AI

1. **Attribution model** — Discount code as primary key; explicit handling of partial returns. AI initially suggested over-engineered multi-table attribution; simplified for the test case.
2. **Tier thresholds** — Business rules (Scale/Keep/Review/Pause) written manually so they're explainable to a client.
3. **Mock data distribution** — Weighted influencers (stars vs underperformers vs high-return) to make the dashboard interesting, not uniform random noise.
4. **Security** — API tokens server-side only; no "helpful" client-side fetch with secrets.

## My workflow (same as production client work)

1. **Spec first** — Scenario requirements → data model → API → UI (see ARCHITECTURE.md).
2. **One module per chat** — `analytics.ts` separate from `shopify.ts` separate from UI.
3. **Human review pass** — Run build, check KPI math on a known subset, fix before calling it done.
4. **Ask the model what it's unsure about** — Caught a bad assumption about Shopify return data living in refunds API only; tags are the client's stated source.

## Honest limit

I did not use AI to create the Shopify Partner dev store — that requires a human Partner account. The repo includes scripts so setup is repeatable once the store exists.
