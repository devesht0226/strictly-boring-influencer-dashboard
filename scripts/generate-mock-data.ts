/**
 * Generates reproducible test data: ~8,000 orders/month, 30 influencers, return tags.
 * Run: npm run generate:mock
 */
import fs from "fs";
import path from "path";
import { INFLUENCERS } from "../src/lib/analytics";
import type { Order, ReturnStatus } from "../src/lib/types";

const OUTPUT = path.join(process.cwd(), "data", "mock-orders.json");
const TARGET_ORDERS = 8000;
const SEED = 16236376;

function mulberry32(a: number) {
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(SEED);

function randomBetween(min: number, max: number): number {
  return min + rand() * (max - min);
}

function pickReturnStatus(baseReturnRate: number): ReturnStatus {
  const r = rand();
  if (r < baseReturnRate * 0.55) return "returned";
  if (r < baseReturnRate) return "partially_returned";
  return "none";
}

function generateOrders(): Order[] {
  const orders: Order[] = [];
  const now = Date.now();
  const thirtyDaysMs = 30 * 24 * 60 * 60 * 1000;

  const profiles = INFLUENCERS.map((inf, i) => {
    const tier = i % 5;
    return {
      ...inf,
      volumeWeight: tier === 0 ? 2.8 : tier === 1 ? 1.6 : tier === 2 ? 1.0 : tier === 3 ? 0.6 : 0.35,
      returnRate: tier === 0 ? 0.08 : tier === 1 ? 0.14 : tier === 2 ? 0.19 : tier === 3 ? 0.26 : 0.32,
      aovBase: tier === 0 ? 95 : tier === 1 ? 78 : 65,
    };
  });

  const totalWeight = profiles.reduce((s, p) => s + p.volumeWeight, 0);

  for (let n = 0; n < TARGET_ORDERS; n++) {
    let roll = rand() * totalWeight;
    let profile = profiles[0];
    for (const p of profiles) {
      roll -= p.volumeWeight;
      if (roll <= 0) {
        profile = p;
        break;
      }
    }

    const createdAt = new Date(now - rand() * thirtyDaysMs).toISOString();
    const totalPrice = Math.round(randomBetween(profile.aovBase * 0.6, profile.aovBase * 1.8) * 100) / 100;

    orders.push({
      id: `mock-${n + 1}`,
      orderNumber: 1000 + n,
      createdAt,
      discountCode: profile.code,
      totalPrice,
      returnStatus: pickReturnStatus(profile.returnRate),
      source: rand() < 0.35 ? "meta_ads" : "influencer",
    });
  }

  return orders.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

const orders = generateOrders();
fs.mkdirSync(path.dirname(OUTPUT), { recursive: true });
fs.writeFileSync(OUTPUT, JSON.stringify(orders, null, 2));

console.log(`Generated ${orders.length} mock orders -> ${OUTPUT}`);
