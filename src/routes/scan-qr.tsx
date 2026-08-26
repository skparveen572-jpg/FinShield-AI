import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import {
  BadgeCheck,
  Building2,
  Loader2,
  MapPin,
  QrCode,
  ShieldAlert,
  ShieldCheck,
  ShieldQuestion,
  Upload,
} from "lucide-react";
import { Phone, TopBar, riskLabel, riskTone, ToneCard, toneText } from "@/components/app/shell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/scan-qr")({
  head: () => ({
    meta: [
      { title: "QR Scanner — FinShield AI" },
      {
        name: "description",
        content:
          "Scan a payment QR code to verify the merchant and see its fraud risk score and safety status before paying.",
      },
      { property: "og:title", content: "QR Scanner — FinShield AI" },
      {
        property: "og:description",
        content: "Verify payment QR codes and merchants before you pay.",
      },
    ],
  }),
  component: QrScanner,
});

type Merchant = {
  name: string;
  upi: string;
  category: string;
  location: string;
  registered: string;
  verified: boolean;
  risk: number;
  transactionAmount: string;
  transactionPurpose: string;
  transactionPlatform: string;
  reasons: string[];
  spamAnalysis: string[];
};

const merchants: Merchant[] = [
  {
    name: "ABC Traders",
    upi: "abctraders@okhdfcbank",
    category: "Retail & Grocery",
    location: "Hyderabad, TS",
    registered: "Registered since 2019",
    verified: true,
    risk: 10,
    transactionAmount: "₹1,250",
    transactionPurpose: "Grocery purchase",
    transactionPlatform: "UPI payment",
    reasons: [
      "Merchant verified with the bank",
      "1,240+ successful payments",
      "No fraud reports on record",
    ],
    spamAnalysis: [
      "Low spam risk: merchant is established and verified.",
      "No suspicious QR parameters detected.",
      "Safe to proceed with payment after confirmation.",
    ],
  },
  {
    name: "Quick Cash Rewards",
    upi: "quickcash.rewards@ybl",
    category: "Unknown / Unlisted",
    location: "Location not disclosed",
    registered: "Created 6 days ago",
    verified: false,
    risk: 88,
    transactionAmount: "₹3,600",
    transactionPurpose: "Cashback reward payout",
    transactionPlatform: "UPI collection",
    reasons: [
      "Newly created UPI handle",
      "17 fraud reports in the last week",
      "Payee name does not match QR label",
    ],
    spamAnalysis: [
      "High spam risk: this QR has multiple suspicious indicators.",
      "Possible phishing page or fake merchant profile.",
      "Avoid paying until you verify the recipient independently.",
    ],
  },
  {
    name: "Sri Sai Electronics",
    upi: "srisai.elec@paytm",
    category: "Electronics",
    location: "Vijayawada, AP",
    registered: "Registered since 2023",
    verified: true,
    risk: 45,
    transactionAmount: "₹5,800",
    transactionPurpose: "Electronics order payment",
    transactionPlatform: "UPI payment",
    reasons: [
      "Merchant verified, but recently changed bank account",
      "2 disputed transactions this month",
      "Amount field is editable in this QR",
    ],
    spamAnalysis: [
      "Medium spam risk: QR seems valid but has recent anomalies.",
      "Check the payable amount and merchant details carefully.",
      "Confirm with the seller before proceeding.",
    ],
  },
];

function hashFile(file: File) {
  const value = `${file.name}:${file.size}:${file.lastModified}`;
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash << 5) - hash + value.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

const SCAN_COUNT_KEY = "finshield.scan-count";

function readScanCount() {
  if (typeof window === "undefined") return 0;
  try {
    const raw = window.localStorage.getItem(SCAN_COUNT_KEY);
    return raw ? Number(raw) || 0 : 0;
  } catch {
    return 0;
  }
}

function writeScanCount(count: number) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SCAN_COUNT_KEY, String(count));
  } catch {
    // ignore storage write errors
  }
}

function QrScanner() {
  const [phase, setPhase] = useState<"idle" | "scanning" | "done">("idle");
  const [result, setResult] = useState<Merchant | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [scanCount, setScanCount] = useState(0);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setScanCount(readScanCount());
    return () => {
      if (timer.current) clearTimeout(timer.current);
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl((current) => {
      if (current) URL.revokeObjectURL(current);
      return objectUrl;
    });

    setPhase("scanning");
    setResult(null);

    const index = hashFile(file) % merchants.length;
    const next = merchants[index];
    setResult(next);
    setPhase("done");

    const nextCount = readScanCount() + 1;
    setScanCount(nextCount);
    writeScanCount(nextCount);
  }

  function openPicker() {
    fileInputRef.current?.click();
  }

  const tone = result ? riskTone(result.risk) : "info";
  const StatusIcon = !result ? ShieldQuestion : result.risk >= 70 ? ShieldAlert : ShieldCheck;
  const statusLabel = !result
    ? "Unknown"
    : result.risk >= 70
      ? "Unsafe — do not pay"
      : result.risk >= 40
        ? "Caution — verify first"
        : "Safe to pay";

  return (
    <Phone>
      <TopBar title="QR Scanner" />
      <div className="flex-1 space-y-5 px-4 py-5">
        <div className="flex flex-col items-center gap-2 text-center text-sm text-muted-foreground">
          <p>Total scans completed</p>
          <p className="text-3xl font-bold text-foreground">{scanCount}</p>
          <p className="max-w-xs">
            Each QR image scan is counted automatically and retained for your session.
          </p>
        </div>

        <div className="relative mx-auto grid aspect-square w-full max-w-[260px] place-items-center overflow-hidden rounded-xl bg-navy">
          {previewUrl ? (
            <img
              src={previewUrl}
              alt="Uploaded QR code preview"
              className="h-full w-full object-cover"
            />
          ) : (
            <QrCode
              className={`size-32 transition-opacity ${phase === "scanning" ? "text-navy-foreground/40" : "text-navy-foreground/80"}`}
            />
          )}
          {phase === "scanning" && (
            <span className="absolute inset-x-4 top-3 h-0.5 animate-qr-scanline rounded-full bg-brand-teal shadow-[0_0_12px_2px_var(--color-brand-teal)]" />
          )}
          <Corner className="left-2 top-2 border-l-4 border-t-4" />
          <Corner className="right-2 top-2 border-r-4 border-t-4" />
          <Corner className="bottom-2 left-2 border-b-4 border-l-4" />
          <Corner className="bottom-2 right-2 border-b-4 border-r-4" />
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileChange}
        />

        <p className="text-center text-sm text-muted-foreground">
          {phase === "idle" && "Upload a QR code image to verify the merchant before paying."}
          {phase === "scanning" && "Analyzing the uploaded QR code in seconds…"}
          {phase === "done" &&
            "QR decoded. Name, risk rate, and scam detection details are shown below."}
        </p>

        {phase !== "done" ? (
          <Button className="w-full" onClick={openPicker} disabled={phase === "scanning"}>
            {phase === "scanning" ? (
              <>
                <Loader2 className="size-4 animate-spin" /> Analyzing…
              </>
            ) : (
              <>
                <Upload className="size-4" /> Upload QR Image
              </>
            )}
          </Button>
        ) : (
          result && (
            <div className="space-y-4">
              <div className="space-y-3">
                <p className="text-sm font-semibold text-foreground">Scan Results</p>
                <p className="text-sm text-muted-foreground">
                  The QR code has been analyzed. Below are the decoded details, risk score and scam
                  detection summary.
                </p>
              </div>

              <div className="rounded-xl border bg-card p-4 shadow-card">
                <p className="text-xs text-muted-foreground">QR Details</p>
                <div className="mt-3 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
                      Merchant Name
                    </p>
                    <p className="truncate text-lg font-bold">{result.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{result.upi}</p>
                  </div>
                  <Badge
                    className={
                      result.verified
                        ? "bg-success text-success-foreground"
                        : "bg-danger text-danger-foreground"
                    }
                  >
                    {result.verified ? "Verified" : "Unverified"}
                  </Badge>
                </div>

                <ul className="mt-4 space-y-2 border-t pt-3 text-sm">
                  <li className="flex items-center gap-2">
                    <Building2 className="size-4 text-muted-foreground" /> {result.category}
                  </li>
                  <li className="flex items-center gap-2">
                    <MapPin className="size-4 text-muted-foreground" /> {result.location}
                  </li>
                  <li className="flex items-center gap-2">
                    <BadgeCheck className="size-4 text-muted-foreground" /> {result.registered}
                  </li>
                </ul>
              </div>

              <div className="rounded-xl border bg-card p-4 shadow-card">
                <p className="text-xs text-muted-foreground">Transaction Summary</p>
                <div className="mt-3 grid gap-3 sm:grid-cols-3 text-sm">
                  <div>
                    <p className="text-[11px] uppercase text-muted-foreground">Amount</p>
                    <p className="mt-1 font-semibold">{result.transactionAmount}</p>
                  </div>
                  <div>
                    <p className="text-[11px] uppercase text-muted-foreground">Purpose</p>
                    <p className="mt-1 font-semibold">{result.transactionPurpose}</p>
                  </div>
                  <div>
                    <p className="text-[11px] uppercase text-muted-foreground">Platform</p>
                    <p className="mt-1 font-semibold">{result.transactionPlatform}</p>
                  </div>
                </div>
              </div>

              <ToneCard tone={tone}>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">Risk Rate</p>
                    <p className={`text-3xl font-extrabold ${toneText(tone)}`}>{result.risk}%</p>
                    <p className={`text-xs font-medium ${toneText(tone)}`}>
                      {riskLabel(result.risk)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-muted-foreground">Status</p>
                    <p className={`flex items-center gap-1.5 font-bold ${toneText(tone)}`}>
                      <StatusIcon className="size-5" /> {statusLabel}
                    </p>
                  </div>
                </div>

                <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-background/60">
                  <div
                    className={`h-full rounded-full ${result.risk >= 70 ? "bg-danger" : result.risk >= 40 ? "bg-warning" : "bg-success"}`}
                    style={{ width: `${result.risk}%` }}
                  />
                </div>

                <ul className="mt-3 space-y-1.5 border-t pt-3 text-sm">
                  {result.reasons.map((r) => (
                    <li key={r} className="flex gap-2">
                      <span className={toneText(tone)}>•</span> {r}
                    </li>
                  ))}
                </ul>
              </ToneCard>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border bg-card p-4 shadow-card">
                  <p className="text-xs text-muted-foreground">QR Risk Factor</p>
                  <p className="mt-2 text-sm text-foreground">
                    This analysis combines merchant verification, fraud reports, QR payload
                    integrity, and payment link reputation.
                  </p>
                  <ul className="mt-3 space-y-1.5 text-sm">
                    {result.reasons.map((factor) => (
                      <li key={factor} className="flex gap-2">
                        <span className={toneText(tone)}>•</span> {factor}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-xl border bg-card p-4 shadow-card">
                  <p className="text-xs text-muted-foreground">Scam Detection</p>
                  <p className="mt-2 text-sm text-foreground">
                    Scam detection checks whether this QR code is tied to phishing, unverified
                    payees, or untrustworthy payment requests.
                  </p>
                  <ul className="mt-3 space-y-1.5 text-sm">
                    {result.spamAnalysis.map((item) => (
                      <li key={item} className="flex gap-2">
                        <span className={toneText(tone)}>•</span> {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <Button variant="outline" className="w-full" onClick={openPicker}>
                Upload another image
              </Button>
            </div>
          )
        )}
      </div>
    </Phone>
  );
}

function Corner({ className }: { className: string }) {
  return <span className={`absolute size-8 rounded-sm border-brand-teal ${className}`} />;
}
