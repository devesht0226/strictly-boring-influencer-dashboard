import type { InfluencerMetrics, Order, ReturnStatus } from "./types";

export const INFLUENCERS = [
  { code: "SARAH15", name: "Sarah K." },
  { code: "ALEX10", name: "Alex M." },
  { code: "JULIA20", name: "Julia R." },
  { code: "MAX12", name: "Max T." },
  { code: "LISA15", name: "Lisa H." },
  { code: "TOM10", name: "Tom B." },
  { code: "ANNA15", name: "Anna W." },
  { code: "BEN20", name: "Ben S." },
  { code: "EMMA10", name: "Emma L." },
  { code: "PAUL15", name: "Paul F." },
  { code: "NINA12", name: "Nina C." },
  { code: "LEO10", name: "Leo D." },
  { code: "MIA15", name: "Mia G." },
  { code: "FINN20", name: "Finn J." },
  { code: "SOPH10", name: "Sophie N." },
  { code: "JAN15", name: "Jan P." },
  { code: "LARA12", name: "Lara V." },
  { code: "NOAH10", name: "Noah Z." },
  { code: "CLARA15", name: "Clara E." },
  { code: "LUKE20", name: "Luke A." },
  { code: "ZOE10", name: "Zoe I." },
  { code: "ERIC15", name: "Eric O." },
  { code: "MAYA12", name: "Maya U." },
  { code: "TIM10", name: "Tim Y." },
  { code: "JADE15", name: "Jade Q." },
  { code: "FELIX20", name: "Felix X." },
  { code: "LENA10", name: "Lena K." },
  { code: "DAVID15", name: "David M." },
  { code: "IRIS12", name: "Iris R." },
  { code: "MARK10", name: "Mark S." },
] as const;

const RETURN_PARTIAL_FACTOR = 0.5;

function isReturned(status: ReturnStatus): boolean {
  return status === "returned" || status === "partially_returned";
}

function returnLoss(order: Order): number {
  if (order.returnStatus === "returned") return order.totalPrice;
  if (order.returnStatus === "partially_returned") return order.totalPrice * RETURN_PARTIAL_FACTOR;
  return 0;
}

export function computeInfluencerMetrics(orders: Order[]): InfluencerMetrics[] {
  const influencerOrders = orders.filter((o) => o.discountCode !== null);

  const byCode = new Map<string, Order[]>();
  for (const order of influencerOrders) {
    const code = order.discountCode!;
    const list = byCode.get(code) ?? [];
    list.push(order);
    byCode.set(code, list);
  }

  const metrics: InfluencerMetrics[] = INFLUENCERS.map(({ code, name }) => {
    const codeOrders = byCode.get(code) ?? [];
    const orderCount = codeOrders.length;
    const grossRevenue = codeOrders.reduce((sum, o) => sum + o.totalPrice, 0);
    const returnedOrders = codeOrders.filter((o) => o.returnStatus === "returned").length;
    const partialReturns = codeOrders.filter((o) => o.returnStatus === "partially_returned").length;
    const metaAdsOrders = codeOrders.filter((o) => o.source === "meta_ads").length;
    const returnRate = orderCount > 0
      ? codeOrders.filter((o) => isReturned(o.returnStatus)).length / orderCount
      : 0;
    const totalLoss = codeOrders.reduce((sum, o) => sum + returnLoss(o), 0);
    const netRevenueEstimate = grossRevenue - totalLoss;
    const avgOrderValue = orderCount > 0 ? grossRevenue / orderCount : 0;

    // Worthwhile score: net revenue weighted down by return rate
    const score = netRevenueEstimate * (1 - returnRate * 0.35);

    let tier: InfluencerMetrics["tier"] = "review";
    if (orderCount >= 80 && returnRate <= 0.12 && netRevenueEstimate >= 8000) tier = "top";
    else if (orderCount >= 40 && returnRate <= 0.18) tier = "solid";
    else if (orderCount < 15 || returnRate > 0.28) tier = "pause";

    return {
      code,
      name,
      orderCount,
      grossRevenue,
      returnedOrders,
      partialReturns,
      metaAdsShare: orderCount > 0 ? metaAdsOrders / orderCount : 0,
      returnRate,
      netRevenueEstimate,
      avgOrderValue,
      score,
      tier,
    };
  });

  return metrics.sort((a, b) => b.score - a.score);
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("de-DE", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatPercent(value: number): string {
  return `${(value * 100).toFixed(1)}%`;
}
