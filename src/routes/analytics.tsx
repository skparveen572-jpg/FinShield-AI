import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import { ChevronRight, Flag, QrCode, Globe } from "lucide-react";
import { Phone, TopBar } from "@/components/app/shell";

const AnalyticsChart = lazy(() => import("@/components/app/analytics-chart"));

export const Route = createFileRoute("/analytics")({
  head: () => ({
    meta: [
      { title: "Analytics — FinShield AI" },
      {
        name: "description",
        content:
          "See your monthly risk trend, scan totals and the top scam threats detected by FinShield AI.",
      },
      { property: "og:title", content: "Analytics — FinShield AI" },
      { property: "og:description", content: "Monthly risk trends and top threats detected." },
    ],
  }),
  component: Analytics,
});

const threats = [
  { icon: Flag, label: "Fake Banking SMS", reports: 45, color: "text-danger" },
  { icon: Globe, label: "Phishing Websites", reports: 32, color: "text-primary" },
  { icon: QrCode, label: "QR Code Scams", reports: 20, color: "text-warning" },
];

function Analytics() {
  return (
    <Phone>
      <TopBar title="Analytics" />
      <div className="flex-1 space-y-6 px-4 py-5">
        <div className="rounded-xl border bg-card p-3 shadow-card">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-sm font-semibold">Risk Trend</h2>
            <div className="flex gap-3 text-[10px] text-muted-foreground">
              <Legend color="bg-success" label="Safe" />
              <Legend color="bg-warning" label="Warning" />
              <Legend color="bg-danger" label="Scam" />
            </div>
          </div>
          <div className="h-48">
            <Suspense
              fallback={
                <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                  Loading chart…
                </div>
              }
            >
              <AnalyticsChart />
            </Suspense>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-2">
          <Stat label="Total Scans" value="142" cls="bg-info-soft text-primary" />
          <Stat label="Safe" value="124" cls="bg-success-soft text-success" />
          <Stat label="Warnings" value="18" cls="bg-warning-soft text-warning" />
          <Stat label="Scams" value="18" cls="bg-danger-soft text-danger" />
        </div>

        <div>
          <h2 className="mb-2 text-sm font-semibold">Top Threats</h2>
          <ul className="divide-y rounded-xl border bg-card shadow-card">
            {threats.map((t) => (
              <li key={t.label} className="flex items-center gap-3 px-3 py-3">
                <t.icon className={`size-4 ${t.color}`} />
                <span className="flex-1 text-sm font-medium">{t.label}</span>
                <span className="text-xs text-muted-foreground">{t.reports} Reports</span>
                <ChevronRight className="size-4 text-muted-foreground" />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Phone>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="flex items-center gap-1">
      <span className={`size-2 rounded-full ${color}`} /> {label}
    </span>
  );
}

function Stat({ label, value, cls }: { label: string; value: string; cls: string }) {
  return (
    <div className={`rounded-xl px-2 py-3 text-center ${cls}`}>
      <p className="text-[10px] leading-tight opacity-80">{label}</p>
      <p className="text-lg font-extrabold">{value}</p>
    </div>
  );
}
