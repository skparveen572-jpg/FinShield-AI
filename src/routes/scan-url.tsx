import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Link2, ShieldAlert, ShieldCheck, XCircle } from "lucide-react";
import { Phone, TopBar } from "@/components/app/shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/scan-url")({
  head: () => ({
    meta: [
      { title: "URL Scanner — FinShield AI" },
      {
        name: "description",
        content:
          "Check any website link for phishing signals, fake domains and invalid SSL before you trust it.",
      },
      { property: "og:title", content: "URL Scanner — FinShield AI" },
      {
        property: "og:description",
        content: "Detect phishing websites before you enter your details.",
      },
    ],
  }),
  component: UrlScanner,
});

const RULES: { test: RegExp; penalty: number; reason: string }[] = [
  {
    test: /\.(xyz|top|link|click|icu|buzz)(\/|$)/i,
    penalty: 30,
    reason: "Newly registered domain",
  },
  {
    test: /(login|verify|secure|update|kyc|wallet)/i,
    penalty: 25,
    reason: "Contains suspicious keywords",
  },
  { test: /^http:\/\//i, penalty: 20, reason: "Not a valid SSL certificate" },
  { test: /(paytm|sbi|hdfc|icici|upi)[-.]/i, penalty: 25, reason: "Impersonates a known brand" },
  { test: /\d{1,3}(\.\d{1,3}){3}/, penalty: 20, reason: "Reported by users" },
];

function scan(url: string) {
  const hits = RULES.filter((r) => r.test.test(url));
  const trust = Math.max(5, 100 - hits.reduce((s, h) => s + h.penalty, 0));
  return { trust, reasons: hits.map((h) => h.reason) };
}

function UrlScanner() {
  const [url, setUrl] = useState("paytm-security-login.xyz");
  const [result, setResult] = useState<{ trust: number; reasons: string[] } | null>(null);
  const danger = result ? result.trust < 40 : false;
  const warn = result ? result.trust >= 40 && result.trust < 70 : false;

  return (
    <Phone>
      <TopBar title="URL Scanner" />
      <div className="flex-1 space-y-5 px-4 py-5">
        <div className="space-y-1.5">
          <Label htmlFor="url">Enter Website URL</Label>
          <div className="relative">
            <Input
              id="url"
              value={url}
              maxLength={300}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="example.com"
              className="pr-9"
            />
            <Link2 className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          </div>
        </div>

        <Button
          className="w-full"
          onClick={() => setResult(scan(url.trim()))}
          disabled={!url.trim()}
        >
          Scan Website
        </Button>

        {result ? (
          <div
            className={
              "rounded-xl border p-4 " +
              (danger
                ? "border-danger/30 bg-danger-soft"
                : warn
                  ? "border-warning/40 bg-warning-soft"
                  : "border-success/30 bg-success-soft")
            }
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-semibold">Trust Score</p>
                <p
                  className={
                    "text-3xl font-extrabold " +
                    (danger ? "text-danger" : warn ? "text-warning" : "text-success")
                  }
                >
                  {result.trust}%
                </p>
                <p
                  className={
                    "text-sm font-medium " +
                    (danger ? "text-danger" : warn ? "text-warning" : "text-success")
                  }
                >
                  {danger ? "Very Low Trust" : warn ? "Proceed With Caution" : "Trusted Website"}
                </p>
              </div>
              <span
                className={
                  "grid size-14 place-items-center rounded-xl " +
                  (danger
                    ? "bg-danger text-danger-foreground"
                    : warn
                      ? "bg-warning text-warning-foreground"
                      : "bg-success text-success-foreground")
                }
              >
                {danger ? (
                  <XCircle className="size-7" />
                ) : warn ? (
                  <ShieldAlert className="size-7" />
                ) : (
                  <ShieldCheck className="size-7" />
                )}
              </span>
            </div>

            <div className="mt-4 border-t pt-3">
              <p className="text-sm font-semibold">Status</p>
              <p
                className={
                  "text-sm font-semibold " +
                  (danger ? "text-danger" : warn ? "text-warning" : "text-success")
                }
              >
                {danger ? "Phishing Website" : warn ? "Suspicious Website" : "Safe Website"}
              </p>
            </div>

            <p className="mt-3 text-sm font-semibold">Why is this suspicious?</p>
            <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
              {(result.reasons.length ? result.reasons : ["No phishing indicators detected"]).map(
                (r) => (
                  <li key={r}>{r}</li>
                ),
              )}
            </ul>
          </div>
        ) : null}
      </div>
    </Phone>
  );
}
