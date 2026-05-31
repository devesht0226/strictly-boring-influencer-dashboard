import { Dashboard } from "@/components/Dashboard";
import { getDashboardData } from "@/lib/db";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const useMock = process.env.USE_MOCK_DATA !== "false";

  try {
    const { summary, metrics } = getDashboardData();

    return (
      <main className="min-h-screen px-6 py-10 md:px-10">
        <header className="mb-10 max-w-6xl">
          <p className="mb-2 text-xs uppercase tracking-widest text-sb-muted">
            Strictly Boring · Test Case · Job ID 16236376
          </p>
          <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">
            Influencer ROI Dashboard
          </h1>
          <p className="mt-3 max-w-2xl text-sb-muted">
            Revenue per influencer, return rate per discount code, and which
            collaborations are worth continuing — for a Shopify store with ~8,000
            orders/month and 30 influencer codes.
          </p>
          <p className="mt-2 text-xs text-sb-muted">
            Data source:{" "}
            {useMock
              ? "mock dataset (8,000 orders · 30 codes · 30 days)"
              : "Shopify Admin API sync"}
          </p>
        </header>

        <Dashboard summary={summary} metrics={metrics} />
      </main>
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";

    return (
      <main className="flex min-h-screen items-center justify-center px-6">
        <div className="max-w-md rounded-lg border border-sb-border bg-sb-card p-8">
          <h1 className="text-lg font-semibold">Setup required</h1>
          <p className="mt-3 text-sm text-sb-muted">{message}</p>
          <pre className="mt-4 overflow-x-auto rounded bg-black/40 p-4 text-xs text-sb-muted">
            npm install{"\n"}npm run generate:mock{"\n"}npm run dev
          </pre>
        </div>
      </main>
    );
  }
}
