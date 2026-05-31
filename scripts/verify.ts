/**
 * Validates mock data and analytics logic. Exit 0 = all checks pass.
 * Run: npm run verify
 */
import fs from "fs";
import path from "path";
import { INFLUENCERS, computeInfluencerMetrics } from "../src/lib/analytics";
import type { Order } from "../src/lib/types";

const MOCK_FILE = path.join(process.cwd(), "data", "mock-orders.json");
let failed = 0;

function check(name: string, ok: boolean, detail?: string) {
  if (ok) {
    console.log(`  ✓ ${name}`);
  } else {
    console.error(`  ✗ ${name}${detail ? ` — ${detail}` : ""}`);
    failed += 1;
  }
}

function main() {
  console.log("Verifying Strictly Boring test-case deliverables...\n");

  check("mock-orders.json exists", fs.existsSync(MOCK_FILE));
  if (!fs.existsSync(MOCK_FILE)) {
    console.error("\nRun: npm run generate:mock");
    process.exit(1);
  }

  const orders = JSON.parse(fs.readFileSync(MOCK_FILE, "utf-8")) as Order[];

  check("exactly 30 influencer codes defined", INFLUENCERS.length === 30);
  check(
    "~8,000 orders/month simulated",
    orders.length >= 7900 && orders.length <= 8100,
    `got ${orders.length}`
  );

  const codes = new Set(orders.map((o) => o.discountCode).filter(Boolean));
  check("all 30 codes appear in orders", codes.size === 30, `got ${codes.size} codes`);

  const withReturns = orders.filter((o) => o.returnStatus !== "none");
  check("return statuses present", withReturns.length > 0, `${withReturns.length} returns`);
  check(
    "both returned and partially_returned exist",
    orders.some((o) => o.returnStatus === "returned") &&
      orders.some((o) => o.returnStatus === "partially_returned")
  );

  const metaAds = orders.filter((o) => o.source === "meta_ads");
  check("meta ads channel simulated", metaAds.length > 0, `${metaAds.length} meta orders`);

  const metrics = computeInfluencerMetrics(orders);
  check("metrics computed for 30 influencers", metrics.length === 30);
  check("top performer has orders", (metrics[0]?.orderCount ?? 0) > 0);
  check(
    "recommendation tiers assigned",
    metrics.some((m) => m.tier === "top") && metrics.some((m) => m.tier === "pause")
  );

  const totalRevenue = metrics.reduce((s, m) => s + m.grossRevenue, 0);
  check("total revenue > 0", totalRevenue > 0, formatEuro(totalRevenue));

  console.log(failed === 0 ? "\nAll checks passed." : `\n${failed} check(s) failed.`);
  process.exit(failed === 0 ? 0 : 1);
}

function formatEuro(n: number) {
  return new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(n);
}

main();
