import fs from "fs";
import path from "path";
import type { DashboardSummary, Order } from "./types";
import { computeInfluencerMetrics } from "./analytics";

const DATA_DIR = path.join(process.cwd(), "data");
const MOCK_FILE = path.join(DATA_DIR, "mock-orders.json");
const SYNC_FILE = path.join(DATA_DIR, "synced-orders.json");

function readJsonFile(filePath: string): Order[] {
  if (!fs.existsSync(filePath)) return [];
  const raw = fs.readFileSync(filePath, "utf-8");
  return JSON.parse(raw) as Order[];
}

export function loadOrders(): Order[] {
  const useMock = process.env.USE_MOCK_DATA !== "false";

  if (useMock) {
    if (!fs.existsSync(MOCK_FILE)) {
      throw new Error(
        "Mock data missing. Run: npm run generate:mock"
      );
    }
    return readJsonFile(MOCK_FILE);
  }

  if (fs.existsSync(SYNC_FILE)) {
    return readJsonFile(SYNC_FILE);
  }

  throw new Error(
    "No synced orders found. Run: npm run shopify:sync (or set USE_MOCK_DATA=true)"
  );
}

export function getDashboardData() {
  const orders = loadOrders();
  const metrics = computeInfluencerMetrics(orders);

  const influencerOrders = orders.filter((o) => o.discountCode);
  const totalRevenue = influencerOrders.reduce((s, o) => s + o.totalPrice, 0);
  const returnedCount = influencerOrders.filter(
    (o) => o.returnStatus !== "none"
  ).length;

  const summary: DashboardSummary = {
    totalOrders: influencerOrders.length,
    totalRevenue,
    overallReturnRate:
      influencerOrders.length > 0 ? returnedCount / influencerOrders.length : 0,
    influencerCount: metrics.filter((m) => m.orderCount > 0).length,
    topPerformer: metrics[0]?.name ?? null,
    generatedAt: new Date().toISOString(),
  };

  return { summary, metrics, orders };
}
