import type { Order, ReturnStatus } from "./types";

interface ShopifyConfig {
  storeDomain: string;
  accessToken: string;
  apiVersion: string;
}

export function getShopifyConfig(): ShopifyConfig | null {
  const storeDomain = process.env.SHOPIFY_STORE_DOMAIN;
  const accessToken = process.env.SHOPIFY_ADMIN_API_TOKEN;
  const apiVersion = process.env.SHOPIFY_API_VERSION ?? "2024-10";

  if (!storeDomain || !accessToken) return null;

  return { storeDomain, accessToken, apiVersion };
}

async function shopifyFetch<T>(
  config: ShopifyConfig,
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `https://${config.storeDomain}/admin/api/${config.apiVersion}/${endpoint}`;
  const res = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      "X-Shopify-Access-Token": config.accessToken,
      ...(options.headers ?? {}),
    },
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Shopify API ${res.status}: ${body}`);
  }

  return res.json() as Promise<T>;
}

interface ShopifyOrdersResponse {
  orders: ShopifyOrder[];
}

interface ShopifyOrder {
  id: number;
  name: string;
  created_at: string;
  total_price: string;
  discount_codes: { code: string; amount: string; type: string }[];
  tags: string;
  note_attributes?: { name: string; value: string }[];
}

function parseReturnStatus(order: ShopifyOrder): ReturnStatus {
  const tags = (order.tags ?? "").toLowerCase();

  if (
    tags.includes("partially returned") ||
    tags.includes("partially_returned") ||
    tags.includes("partial_return")
  ) {
    return "partially_returned";
  }
  if (tags.includes("returned")) {
    return "returned";
  }

  const metaReturn = order.note_attributes?.find(
    (a) => a.name.toLowerCase() === "return_status"
  );
  const metaVal = metaReturn?.value.toLowerCase() ?? "";
  if (metaVal.includes("partial")) return "partially_returned";
  if (metaVal.includes("return")) return "returned";

  return "none";
}

function extractDiscountCode(order: ShopifyOrder): string | null {
  const fromDiscount = order.discount_codes?.[0]?.code?.toUpperCase();
  if (fromDiscount) return fromDiscount;

  const fromNote = order.note_attributes?.find(
    (a) => a.name.toLowerCase() === "discount_code"
  );
  if (fromNote?.value) return fromNote.value.toUpperCase();

  const tags = (order.tags ?? "").split(",").map((t) => t.trim());
  for (const tag of tags) {
    if (tag.toLowerCase().startsWith("influencer:")) {
      return tag.split(":")[1]?.toUpperCase() ?? null;
    }
  }

  return null;
}

function detectSource(order: ShopifyOrder): Order["source"] {
  const tags = (order.tags ?? "").toLowerCase();
  if (tags.includes("meta_ads") || tags.includes("meta ads")) return "meta_ads";
  return "influencer";
}

function mapShopifyOrder(order: ShopifyOrder): Order | null {
  const discountCode = extractDiscountCode(order);
  if (!discountCode) return null;

  return {
    id: String(order.id),
    orderNumber: parseInt(order.name.replace("#", ""), 10) || order.id,
    createdAt: order.created_at,
    discountCode,
    totalPrice: parseFloat(order.total_price),
    returnStatus: parseReturnStatus(order),
    source: detectSource(order),
  };
}

export async function fetchAllDiscountOrders(): Promise<Order[]> {
  const config = getShopifyConfig();
  if (!config) {
    throw new Error("Shopify credentials missing in environment");
  }

  const orders: Order[] = [];
  let sinceId: number | null = null;
  let page = 0;

  while (page < 50) {
    const params = new URLSearchParams({
      status: "any",
      limit: "250",
      fields: "id,name,created_at,total_price,discount_codes,tags,note_attributes",
    });
    if (sinceId) params.set("since_id", String(sinceId));

    const data = await shopifyFetch<ShopifyOrdersResponse>(
      config,
      `orders.json?${params}`
    );

    if (data.orders.length === 0) break;

    for (const raw of data.orders) {
      const mapped = mapShopifyOrder(raw);
      if (mapped) orders.push(mapped);
    }

    sinceId = data.orders[data.orders.length - 1].id;
    page += 1;

    if (data.orders.length < 250) break;
  }

  return orders;
}

export async function createPriceRule(
  config: ShopifyConfig,
  code: string,
  percentage: number
): Promise<void> {
  const rule = await shopifyFetch<{ price_rule: { id: number } }>(
    config,
    "price_rules.json",
    {
      method: "POST",
      body: JSON.stringify({
        price_rule: {
          title: `Influencer ${code}`,
          target_type: "line_item",
          target_selection: "all",
          allocation_method: "across",
          value_type: "percentage",
          value: `-${percentage}`,
          customer_selection: "all",
          starts_at: new Date().toISOString(),
        },
      }),
    }
  );

  await shopifyFetch(
    config,
    `price_rules/${rule.price_rule.id}/discount_codes.json`,
    {
      method: "POST",
      body: JSON.stringify({
        discount_code: { code },
      }),
    }
  );
}

export async function createTestOrder(
  config: ShopifyConfig,
  variantId: number,
  discountCode: string,
  options: { tags?: string[]; source?: Order["source"] } = {}
): Promise<void> {
  const extraTags = options.tags ?? [];
  const sourceTag = options.source === "meta_ads" ? "meta_ads" : "";
  const allTags = [`influencer:${discountCode}`, ...extraTags, sourceTag].filter(Boolean);

  await shopifyFetch(config, "orders.json", {
    method: "POST",
    body: JSON.stringify({
      order: {
        line_items: [{ variant_id: variantId, quantity: 1 }],
        discount_codes: [{ code: discountCode, type: "percentage", amount: "10" }],
        note_attributes: [{ name: "discount_code", value: discountCode }],
        tags: allTags.join(", "),
        financial_status: "paid",
        send_receipt: false,
        send_fulfillment_receipt: false,
      },
    }),
  });
}
