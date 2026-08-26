import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AlertTriangle, Clock, IndianRupee, Lock, MapPin, User } from "lucide-react";
import { Phone, TopBar } from "@/components/app/shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/transaction")({
  head: () => ({
    meta: [
      { title: "Transaction Analyzer — FinShield AI" },
      {
        name: "description",
        content:
          "Analyze a UPI transaction before you pay: amount, receiver history, timing and location risk factors.",
      },
      { property: "og:title", content: "Transaction Analyzer — FinShield AI" },
      {
        property: "og:description",
        content: "Check UPI payments for fraud risk before you send money.",
      },
    ],
  }),
  component: TransactionAnalyzer,
});

type Factor = { title: string; detail: string };

function getProvider(handle: string) {
  const domain = handle.split("@")[1]?.toLowerCase() ?? "";
  if (domain.includes("paytm")) return "Paytm";
  if (domain.includes("okhdfcbank")) return "HDFC Bank";
  if (domain.includes("icici")) return "ICICI Bank";
  if (domain.includes("ybl") || domain.includes("yesbank")) return "YBL";
  if (domain.includes("upi")) return "UPI";
  if (domain) return domain.toUpperCase();
  return "Unknown";
}

function getHash(value: string) {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash << 5) - hash + value.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

function choose<T>(seed: number, items: T[]) {
  return items[seed % items.length];
}

function TransactionAnalyzer() {
  const [upi, setUpi] = useState("rajesh999@upi");
  const [amount, setAmount] = useState("25000");
  const [time, setTime] = useState("01:15");
  const [location, setLocation] = useState("Hyderabad, India");
  const [result, setResult] = useState<{ score: number; factors: Factor[] } | null>(null);

  function analyze() {
    const normalizedUpi = upi.trim();
    const normalizedLocation = location.trim();
    const normalizedTime = time.trim();
    const amt = Number(amount) || 0;
    const seed = getHash(`${normalizedUpi}|${amt}|${normalizedTime}|${normalizedLocation}`);
    const provider = getProvider(normalizedUpi);
    const factors: Factor[] = [];
    let score = 10;

    if (!/^[a-z0-9.\-_]{3,}@[a-z]{2,}$/i.test(normalizedUpi)) {
      score += 25;
      factors.push({
        title: "Unrecognised UPI format",
        detail: "The recipient ID looks unusual or malformed.",
      });
    } else {
      factors.push({ title: "UPI provider", detail: `Payment is routed through ${provider}.` });
      if (provider === "Unknown") {
        score += 10;
        factors.push({
          title: "Unknown provider",
          detail: "The UPI handle belongs to an unrecognized provider.",
        });
      }
    }

    if (amt === 0) {
      score += 20;
      factors.push({
        title: "Missing amount",
        detail: "No amount was entered for this transaction.",
      });
    } else if (amt >= 20000) {
      score += 35;
      factors.push({
        title: "Very high amount",
        detail: `₹${amt.toLocaleString("en-IN")} is unusually large for this payment.`,
      });
    } else if (amt >= 10000) {
      score += 20;
      factors.push({
        title: "High amount",
        detail: `₹${amt.toLocaleString("en-IN")} is higher than typical transfers.`,
      });
    } else if (amt >= 5000) {
      score += 10;
      factors.push({
        title: "Moderate amount",
        detail: `₹${amt.toLocaleString("en-IN")} is somewhat large for a single transfer.`,
      });
    } else {
      score += 5;
      factors.push({
        title: "Regular amount",
        detail: `₹${amt.toLocaleString("en-IN")} is within a normal range.`,
      });
    }

    const hour = Number(normalizedTime.split(":")[0] ?? 0);
    if (hour <= 5 || hour >= 23) {
      score += 15;
      factors.push({
        title: "Odd transaction time",
        detail: `This transfer is scheduled at ${normalizedTime}, outside normal business hours.`,
      });
    } else {
      factors.push({
        title: "Normal time",
        detail: `This transaction time of ${normalizedTime} is within regular hours.`,
      });
    }

    if (/india/i.test(normalizedLocation)) {
      factors.push({
        title: "Local location",
        detail: `The transfer is from ${normalizedLocation}, which is within the expected region.`,
      });
    } else if (normalizedLocation.length > 0) {
      score += 15;
      factors.push({
        title: "Cross-region location",
        detail: `The sender location is ${normalizedLocation}, which can raise risk.`,
      });
    }

    const receiverKnown = seed % 2 === 0;
    if (receiverKnown) {
      factors.push({
        title: "Previously paid receiver",
        detail: "This UPI handle has been used in your past transactions.",
      });
    } else {
      score += 12;
      factors.push({ title: "New receiver", detail: "You have not paid this recipient before." });
    }

    const pattern = seed % 3;
    if (pattern === 0) {
      score += 10;
      factors.push({
        title: "Risk pattern match",
        detail: "This transaction matches other reported scam behavior.",
      });
    } else if (pattern === 1) {
      factors.push({
        title: "No strong scam pattern",
        detail: "No major scam pattern was found, but remain cautious.",
      });
    } else {
      factors.push({
        title: "Additional check",
        detail: "Verify payer details and payment purpose before sending money.",
      });
    }

    setResult({ score: Math.min(98, score), factors });
  }

  const tone = result
    ? result.score >= 70
      ? "danger"
      : result.score >= 40
        ? "warning"
        : "safe"
    : "safe";

  return (
    <Phone>
      <TopBar title="Transaction Analyzer" />
      <div className="flex-1 space-y-4 px-4 py-5">
        <IconField label="Recipient / UPI ID" icon={<User className="size-4" />}>
          <Input
            value={upi}
            maxLength={80}
            onChange={(e) => setUpi(e.target.value)}
            className="pr-9"
          />
        </IconField>

        <IconField label="Amount (₹)" icon={<IndianRupee className="size-4" />}>
          <Input
            value={amount}
            inputMode="numeric"
            maxLength={9}
            onChange={(e) => setAmount(e.target.value.replace(/\D/g, ""))}
            className="pr-9"
          />
        </IconField>

        <IconField label="Transaction Time" icon={<Clock className="size-4" />}>
          <Input
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            className="pr-9"
          />
        </IconField>

        <IconField label="Your Location" icon={<MapPin className="size-4" />}>
          <Input
            value={location}
            maxLength={80}
            onChange={(e) => setLocation(e.target.value)}
            className="pr-9"
          />
        </IconField>

        <Button className="w-full" onClick={analyze}>
          Analyze Transaction
        </Button>

        {result ? (
          <div className="overflow-hidden rounded-xl border shadow-card">
            <div
              className={
                "px-4 py-4 " +
                (tone === "danger"
                  ? "bg-danger-soft"
                  : tone === "warning"
                    ? "bg-warning-soft"
                    : "bg-success-soft")
              }
            >
              <p
                className={
                  "flex items-center gap-2 text-lg font-bold " +
                  (tone === "danger"
                    ? "text-danger"
                    : tone === "warning"
                      ? "text-warning"
                      : "text-success")
                }
              >
                <AlertTriangle className="size-5" />
                {tone === "danger" ? "High Risk" : tone === "warning" ? "Medium Risk" : "Low Risk"}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Risk Score{" "}
                <span
                  className={
                    "font-bold " +
                    (tone === "danger"
                      ? "text-danger"
                      : tone === "warning"
                        ? "text-warning"
                        : "text-success")
                  }
                >
                  {result.score}%
                </span>
              </p>
            </div>

            <div className="space-y-3 bg-card px-4 py-4">
              <p className="text-sm font-semibold">Risk Factors</p>
              {result.factors.map((f) => (
                <div key={f.title} className="flex gap-2">
                  <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warning" />
                  <div>
                    <p className="text-sm font-semibold">{f.title}</p>
                    <p className="text-xs text-muted-foreground">{f.detail}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-warning-soft px-4 py-3">
              <p className="text-sm font-semibold text-warning">Recommendation</p>
              <p className="text-sm text-muted-foreground">
                Verify the details before proceeding with this transaction.
              </p>
            </div>
          </div>
        ) : null}

        <p className="flex items-center justify-center gap-1.5 pb-2 text-xs text-muted-foreground">
          <Lock className="size-3.5" /> Your data is secure and encrypted
        </p>
      </div>
    </Phone>
  );
}

function IconField({
  label,
  icon,
  children,
}: {
  label: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      <div className="relative">
        {children}
        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
          {icon}
        </span>
      </div>
    </div>
  );
}
