/**
 * Pulls discount-code orders from Shopify and writes data/synced-orders.json
 * Run: npm run shopify:sync
 */
import fs from "fs";
import path from "path";
import { fetchAllDiscountOrders } from "../src/lib/shopify";
import { loadEnv } from "./load-env";

loadEnv();

async function main() {
  const orders = await fetchAllDiscountOrders();
  const out = path.join(process.cwd(), "data", "synced-orders.json");

  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, JSON.stringify(orders, null, 2));

  console.log(`Synced ${orders.length} discount-code orders -> ${out}`);
  console.log("Start dashboard with: USE_MOCK_DATA=false npm run dev");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
