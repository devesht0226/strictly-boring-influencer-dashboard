# Shopify Development Store Setup

Step-by-step guide to satisfy the test-case requirement: *"Create a free Shopify Development Store and set up test data."*

## 1. Create a Partner account

1. Go to [https://partners.shopify.com/signup](https://partners.shopify.com/signup)
2. Sign up (free)

## 2. Create a Development Store

1. Partner Dashboard → **Stores** → **Add store** → **Create development store**
2. Choose **Create a store to test and build**
3. Name it e.g. `strictly-boring-test`
4. Your store URL will be: `strictly-boring-test.myshopify.com`

## 3. Add a product

1. Open the store admin → **Products** → **Add product**
2. Add any product (e.g. "Test Hoodie", €79.00) — one product is enough

## 4. Create a Custom App (Admin API token)

1. Store admin → **Settings** → **Apps and sales channels** → **Develop apps**
2. **Allow custom app development** (if prompted)
3. **Create an app** → name: `Influencer Dashboard`
4. **Configure Admin API scopes:**
   - `read_orders`
   - `write_orders`
   - `write_discounts` (or `read_discounts` + `write_price_rules`)
5. **Install app** → reveal **Admin API access token** (`shpat_...`)

## 5. Configure this project

```bash
cp .env.example .env.local
```

Edit `.env.local`:

```env
USE_MOCK_DATA=false
SHOPIFY_STORE_DOMAIN=strictly-boring-test.myshopify.com
SHOPIFY_ADMIN_API_TOKEN=shpat_your_token_here
SHOPIFY_API_VERSION=2024-10
SHOPIFY_SEED_ORDERS=200
```

## 6. Seed test data

```bash
npm run shopify:seed
```

This creates:
- **30 discount codes** (SARAH15, ALEX10, …)
- **200 orders** by default (adjust with `SHOPIFY_SEED_ORDERS`)
- Return tags: `returned`, `partially returned`
- Meta ads attribution via `meta_ads` tag (~35% of orders)

> **Note:** Creating 8,000 orders via API is slow and rate-limited. The repo uses **8,000-order mock data** for the dashboard demo (`npm run generate:mock`). The Shopify seed proves real API integration; mock data matches the full scenario volume.

## 7. Sync and run

```bash
npm run shopify:sync
USE_MOCK_DATA=false npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Troubleshooting

| Error | Fix |
|-------|-----|
| `No products found` | Add at least one product in the dev store |
| `401 Unauthorized` | Regenerate Admin API token; check store domain |
| `429 Too Many Requests` | Lower `SHOPIFY_SEED_ORDERS` or increase sleep in seed script |
| Discount code skipped | Code may already exist — safe to ignore |

## Return data in Shopify

Returns are tracked as **order tags** (as specified in the test case):

- `returned` — full return
- `partially returned` — partial return

The sync layer also reads `note_attributes.return_status` if present.
