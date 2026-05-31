"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { DashboardSummary, InfluencerMetrics } from "@/lib/types";
import { formatCurrency, formatPercent } from "@/lib/analytics";

interface DashboardProps {
  summary: DashboardSummary;
  metrics: InfluencerMetrics[];
}

export function Dashboard({ summary, metrics }: DashboardProps) {
  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <SummaryCard label="Influencer orders (30d)" value={summary.totalOrders.toLocaleString("de-DE")} />
        <SummaryCard label="Gross revenue" value={formatCurrency(summary.totalRevenue)} />
        <SummaryCard label="Overall return rate" value={formatPercent(summary.overallReturnRate)} />
        <SummaryCard
          label="Top performer"
          value={summary.topPerformer ?? "—"}
          sub={`${summary.influencerCount} active codes`}
        />
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <Card title="Net revenue — top 10 influencers">
          <RevenueChart data={metrics} />
        </Card>
        <Card title="Return rate — watch list (≥20 orders)">
          <ReturnRateChart data={metrics} />
        </Card>
      </section>

      <Card title="All influencers — recommendation tiers">
        <p className="mb-4 text-xs text-sb-muted">
          Scale = high net revenue + low returns · Pause = low volume or return rate &gt;28%
        </p>
        <InfluencerTable data={metrics} />
      </Card>
    </div>
  );
}

function SummaryCard({
  label,
  value,
  sub,
}: {
  label: string;
  value: string;
  sub?: string;
}) {
  return (
    <div className="rounded-lg border border-sb-border bg-sb-card p-5">
      <p className="text-xs uppercase tracking-wide text-sb-muted">{label}</p>
      <p className="mt-2 text-2xl font-semibold">{value}</p>
      {sub && <p className="mt-1 text-xs text-sb-muted">{sub}</p>}
    </div>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-sb-border bg-sb-card p-5">
      <h2 className="mb-4 text-sm font-medium text-sb-muted">{title}</h2>
      {children}
    </div>
  );
}

interface Props {
  data: InfluencerMetrics[];
}

export function RevenueChart({ data }: Props) {
  const top10 = data.slice(0, 10).map((m) => ({
    name: m.code,
    net: Math.round(m.netRevenueEstimate),
    gross: Math.round(m.grossRevenue),
  }));

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={top10} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" />
          <XAxis dataKey="name" tick={{ fill: "#888", fontSize: 11 }} />
          <YAxis tick={{ fill: "#888", fontSize: 11 }} />
          <Tooltip
            contentStyle={{ background: "#1a1a1a", border: "1px solid #2a2a2a" }}
            formatter={(value: number) => formatCurrency(value)}
          />
          <Bar dataKey="net" name="Net revenue" fill="#f5f5f5" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function ReturnRateChart({ data }: Props) {
  const sorted = [...data]
    .filter((m) => m.orderCount >= 20)
    .sort((a, b) => b.returnRate - a.returnRate)
    .slice(0, 10)
    .map((m) => ({
      name: m.code,
      rate: Math.round(m.returnRate * 1000) / 10,
    }));

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={sorted} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" />
          <XAxis dataKey="name" tick={{ fill: "#888", fontSize: 11 }} />
          <YAxis tick={{ fill: "#888", fontSize: 11 }} unit="%" />
          <Tooltip
            contentStyle={{ background: "#1a1a1a", border: "1px solid #2a2a2a" }}
            formatter={(value: number) => `${value}%`}
          />
          <Bar dataKey="rate" name="Return rate" fill="#ef4444" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

const tierStyles: Record<InfluencerMetrics["tier"], string> = {
  top: "bg-green-900/40 text-green-400 border-green-800",
  solid: "bg-zinc-800 text-zinc-300 border-zinc-700",
  review: "bg-yellow-900/30 text-yellow-400 border-yellow-800",
  pause: "bg-red-900/30 text-red-400 border-red-800",
};

const tierLabels: Record<InfluencerMetrics["tier"], string> = {
  top: "Scale",
  solid: "Keep",
  review: "Review",
  pause: "Pause",
};

export function InfluencerTable({ data }: Props) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-sb-border text-left text-sb-muted">
            <th className="pb-3 pr-4 font-medium">Influencer</th>
            <th className="pb-3 pr-4 font-medium">Code</th>
            <th className="pb-3 pr-4 font-medium text-right">Orders</th>
            <th className="pb-3 pr-4 font-medium text-right">Gross</th>
            <th className="pb-3 pr-4 font-medium text-right">Net (est.)</th>
            <th className="pb-3 pr-4 font-medium text-right">Return rate</th>
            <th className="pb-3 pr-4 font-medium text-right">Meta ads</th>
            <th className="pb-3 pr-4 font-medium text-right">AOV</th>
            <th className="pb-3 font-medium">Recommendation</th>
          </tr>
        </thead>
        <tbody>
          {data.map((m) => (
            <tr key={m.code} className="border-b border-sb-border/60 hover:bg-white/[0.02]">
              <td className="py-3 pr-4">{m.name}</td>
              <td className="py-3 pr-4 font-mono text-xs">{m.code}</td>
              <td className="py-3 pr-4 text-right">{m.orderCount.toLocaleString("de-DE")}</td>
              <td className="py-3 pr-4 text-right">{formatCurrency(m.grossRevenue)}</td>
              <td className="py-3 pr-4 text-right">{formatCurrency(m.netRevenueEstimate)}</td>
              <td className="py-3 pr-4 text-right">{formatPercent(m.returnRate)}</td>
              <td className="py-3 pr-4 text-right">{formatPercent(m.metaAdsShare)}</td>
              <td className="py-3 pr-4 text-right">{formatCurrency(m.avgOrderValue)}</td>
              <td className="py-3">
                <span
                  className={`inline-block rounded border px-2 py-0.5 text-xs font-medium ${tierStyles[m.tier]}`}
                >
                  {tierLabels[m.tier]}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
