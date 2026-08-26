import { memo } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const data = [
  { day: "1 May", safe: 22, warning: 10, scam: 4 },
  { day: "8 May", safe: 30, warning: 14, scam: 6 },
  { day: "15 May", safe: 26, warning: 12, scam: 5 },
  { day: "22 May", safe: 40, warning: 18, scam: 8 },
  { day: "29 May", safe: 52, warning: 20, scam: 9 },
];

function AnalyticsChart() {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -20 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
        <XAxis dataKey="day" tick={{ fontSize: 10 }} stroke="var(--muted-foreground)" />
        <YAxis tick={{ fontSize: 10 }} stroke="var(--muted-foreground)" />
        <Tooltip
          contentStyle={{
            background: "var(--card)",
            border: "1px solid var(--border)",
            borderRadius: 12,
            fontSize: 12,
          }}
        />
        <Line type="monotone" dataKey="safe" stroke="var(--success)" strokeWidth={2} dot={false} />
        <Line
          type="monotone"
          dataKey="warning"
          stroke="var(--warning)"
          strokeWidth={2}
          dot={false}
        />
        <Line type="monotone" dataKey="scam" stroke="var(--danger)" strokeWidth={2} dot={false} />
      </LineChart>
    </ResponsiveContainer>
  );
}

export default memo(AnalyticsChart);
