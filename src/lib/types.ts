export type ReturnStatus = "none" | "returned" | "partially_returned";

export interface Influencer {
  code: string;
  name: string;
}

export interface Order {
  id: string;
  orderNumber: number;
  createdAt: string;
  discountCode: string | null;
  totalPrice: number;
  returnStatus: ReturnStatus;
  source: "influencer" | "meta_ads" | "organic";
}

export interface InfluencerMetrics {
  code: string;
  name: string;
  orderCount: number;
  grossRevenue: number;
  returnedOrders: number;
  partialReturns: number;
  metaAdsShare: number;
  returnRate: number;
  netRevenueEstimate: number;
  avgOrderValue: number;
  score: number;
  tier: "top" | "solid" | "review" | "pause";
}

export interface DashboardSummary {
  totalOrders: number;
  totalRevenue: number;
  overallReturnRate: number;
  influencerCount: number;
  topPerformer: string | null;
  generatedAt: string;
}
