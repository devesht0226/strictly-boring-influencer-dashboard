/**
 * Seeds a Shopify Development Store:
 *   - 30 influencer discount codes (SARAH15, ALEX10, …)
 *   - Bulk test orders with return tags + meta_ads attribution
 *
 * Prerequisites: Partner dev store + Admin API token (read/write orders, write discounts).
 * Run: npm run shopify:seed
 */
import { INFLUENCERS } from "../src/lib/analytics";
import { createPriceRule, createTestOrder, getShopifyConfig } from "../src/lib/shopify";
import { loadEnv } from "./load-env";

loadEnv();

const BULK_ORDERS = parseInt(process.env.SHOPIFY_SEED_ORDERS ?? "200", 10);

async function getFirstVariantId(config: NonNullable<ReturnType<typeof getShopifyConfig>>): Promise<number> {
  const res = await fetch(
    `https://${config.storeDomain}/admin/api/${config.apiVersion}/products.json?limit=1`,
    {
      headers: {
        "X-Shopify-Access-Token": config.accessToken,
        "Content-Type": "application/json",
      },
    }
  );

  if (!res.ok) throw new Error(`Failed to fetch products: ${await res.text()}`);

  const data = (await res.json()) as {
    products: { variants: { id: number }[] }[];
  };

  const variantId = data.products[0]?.variants[0]?.id;
  if (!variantId) {
    throw new Error("No products found. Add at least one product to your dev store first.");
  }

  return variantId;
}

function pickReturnTag(returnRate: number): string[] {
  const r = Math.random();
  if (r < returnRate * 0.55) return ["returned"];
  if (r < returnRate) return ["partially returned"];
  return [];
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function main() {
  const config = getShopifyConfig();
  if (!config) {
    console.error("Set SHOPIFY_STORE_DOMAIN and SHOPIFY_ADMIN_API_TOKEN in .env.local");
    process.exit(1);
  }

  console.log(`Seeding ${config.storeDomain}...\n`);

  const variantId = await getFirstVariantId(config);

  console.log("Creating 30 discount codes...");
  for (const { code } of INFLUENCERS) {
    const pct = parseInt(code.replace(/\D/g, ""), 10) || 10;
    try {
      await createPriceRule(config, code, pct);
      console.log(`  + ${code} (${pct}%)`);
    } catch (e) {
      console.warn(`  ~ ${code} skipped (may exist): ${(e as Error).message}`);
    }
    await sleep(300);
  }

  console.log(`\nCreating ${BULK_ORDERS} test orders (set SHOPIFY_SEED_ORDERS for more)...`);
  const profiles = INFLUENCERS.map((inf, i) => ({
    ...inf,
    weight: i % 5 === 0 ? 3 : i % 5 === 1 ? 2 : 1,
    returnRate: i % 5 === 0 ? 0.08 : i % 5 === 4 ? 0.3 : 0.15,
  }));
  const totalWeight = profiles.reduce((s, p) => s + p.weight, 0);

  for (let n = 0; n < BULK_ORDERS; n++) {
    let roll = Math.random() * totalWeight;
    let profile = profiles[0];
    for (const p of profiles) {
      roll -= p.weight;
      if (roll <= 0) {
        profile = p;
        break;
      }
    }

    const returnTags = pickReturnTag(profile.returnRate);
    const source = Math.random() < 0.35 ? ("meta_ads" as const) : ("influencer" as const);

    await createTestOrder(config, variantId, profile.code, {
      tags: returnTags,
      source,
    });

    if ((n + 1) % 25 === 0) {
      console.log(`  ... ${n + 1}/${BULK_ORDERS} orders`);
      await sleep(500);
    } else {
      await sleep(200);
    }
  }

  console.log("\nDone.");
  console.log("Next: npm run shopify:sync");
  console.log("Then:  USE_MOCK_DATA=false npm run dev");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
