import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AlertOctagon, ShieldCheck } from "lucide-react";
import { Phone, TopBar, ToneCard, riskLabel, riskTone } from "@/components/app/shell";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export const Route = createFileRoute("/scan-sms")({
  head: () => ({
    meta: [
      { title: "SMS Scanner — FinShield AI" },
      {
        name: "description",
        content:
          "Paste any suspicious SMS and get an instant AI risk score with the reasons it looks like a scam.",
      },
      { property: "og:title", content: "SMS Scanner — FinShield AI" },
      {
        property: "og:description",
        content: "Instant AI risk scoring for suspicious text messages.",
      },
    ],
  }),
  component: SmsScanner,
});

const SAMPLE =
  "Dear Customer,\nYour SBI account will be blocked today. Click the link to verify now.\nhttp://bit.ly/verify-sbi";

const SIGNALS: { test: RegExp; weight: number; reason: string }[] = [
  { test: /https?:\/\/|bit\.ly|tinyurl/i, weight: 30, reason: "Contains suspicious link" },
  {
    test: /block|urgent|immediately|today|expire|suspend/i,
    weight: 25,
    reason: "Creates urgency and fear",
  },
  { test: /kyc|otp|pin|password|verify/i, weight: 20, reason: "Asks for sensitive credentials" },
  { test: /win|lottery|prize|reward|cashback/i, weight: 20, reason: "Unrealistic reward offer" },
  { test: /\b\d{10}\b|xyz|\.top|\.link/i, weight: 10, reason: "Not from official sender" },
];

function analyze(text: string) {
  const reasons = SIGNALS.filter((s) => s.test.test(text));
  const score = Math.min(
    95,
    reasons.reduce((sum, r) => sum + r.weight, 0),
  );
  return { score, reasons: reasons.map((r) => r.reason) };
}

function SmsScanner() {
  const [text, setText] = useState(SAMPLE);
  const [result, setResult] = useState<{ score: number; reasons: string[] } | null>(null);
  const tone = result ? riskTone(result.score) : "safe";

  return (
    <Phone>
      <TopBar title="SMS Scanner" />
      <div className="flex-1 space-y-5 px-4 py-5">
        <div className="rounded-xl border bg-card p-3 shadow-card">
          <p className="mb-2 text-sm font-semibold">Paste SMS / Message</p>
          <Textarea
            value={text}
            maxLength={500}
            rows={6}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste the message you received…"
          />
          <p className="mt-1 text-right text-xs text-muted-foreground">{text.length}/500</p>
        </div>

        <Button
          className="w-full"
          onClick={() => setResult(analyze(text.trim()))}
          disabled={!text.trim()}
        >
          Analyze
        </Button>

        {result ? (
          <div className="rounded-xl border bg-card p-4 shadow-card">
            <p className="text-sm font-semibold">Risk Score</p>
            <div className="my-4 flex flex-col items-center">
              <Gauge value={result.score} tone={tone} />
              <p
                className={
                  "mt-1 text-sm font-semibold " +
                  (tone === "danger"
                    ? "text-danger"
                    : tone === "warning"
                      ? "text-warning"
                      : "text-success")
                }
              >
                {riskLabel(result.score)}
              </p>
            </div>

            <ToneCard tone={tone}>
              <p
                className={
                  "flex items-center gap-2 text-sm font-bold " +
                  (tone === "danger"
                    ? "text-danger"
                    : tone === "warning"
                      ? "text-warning"
                      : "text-success")
                }
              >
                {tone === "safe" ? (
                  <ShieldCheck className="size-4" />
                ) : (
                  <AlertOctagon className="size-4" />
                )}
                {tone === "safe" ? "Looks Safe" : "Scam Detected"}
              </p>
              <p className="mt-3 text-sm font-semibold">Why is this suspicious?</p>
              <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                {(result.reasons.length ? result.reasons : ["No known scam signals found"]).map(
                  (r) => (
                    <li key={r}>{r}</li>
                  ),
                )}
              </ul>
            </ToneCard>
          </div>
        ) : null}
      </div>
    </Phone>
  );
}

export function Gauge({
  value,
  tone,
}: {
  value: number;
  tone: "safe" | "warning" | "danger" | "info";
}) {
  const r = 54;
  const circumference = Math.PI * r;
  const stroke =
    tone === "danger" ? "var(--danger)" : tone === "warning" ? "var(--warning)" : "var(--success)";
  return (
    <div className="relative h-[78px] w-[140px]">
      <svg viewBox="0 0 140 78" className="h-full w-full">
        <path
          d="M 16 70 A 54 54 0 0 1 124 70"
          fill="none"
          stroke="var(--border)"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <path
          d="M 16 70 A 54 54 0 0 1 124 70"
          fill="none"
          stroke={stroke}
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={`${(value / 100) * circumference} ${circumference}`}
        />
      </svg>
      <span className="absolute inset-x-0 bottom-0 text-center text-2xl font-extrabold">
        {value}%
      </span>
    </div>
  );
}
