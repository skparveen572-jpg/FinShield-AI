// Git
import { createFileRoute, Link } from "@tanstack/react-router";
import { ShieldCheck, ScanLine, QrCode, MessageSquareWarning } from "lucide-react";
import { Phone } from "@/components/app/shell";
import { Button } from "@/components/ui/button";
import { useEffect } from "react";
import axios from "axios";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "FinShield AI — AI Powered Scam Protection" },
      {
        name: "description",
        content:
          "Get started with FinShield AI: detect scam SMS, phishing websites, malicious QR codes and risky UPI transactions in seconds.",
      },
      { property: "og:title", content: "FinShield AI — AI Powered Scam Protection" },
      {
        property: "og:description",
        content: "Start protecting yourself from financial scams with real-time AI risk scoring.",
      },
    ],
  }),
  component: Splash,
});

function Splash() {
  useEffect(() => {
    axios
      .get("http://localhost:5000")
      .then((response) => {
        console.log("Backend Response:", response.data);
      })
      .catch((error) => {
        console.error("Backend Error:", error);
      });
  }, []);
  return (
    <Phone>
      <div className="relative flex flex-1 flex-col overflow-hidden bg-[linear-gradient(135deg,_rgba(13,27,49,1),_rgba(31,41,95,1))] px-6 pb-10 pt-16 text-navy-foreground">
        <div className="absolute -right-20 -top-24 size-64 rounded-full bg-brand-teal/15" />
        <div className="absolute -bottom-24 -left-20 size-64 rounded-full bg-brand-teal/8" />

        <div className="relative flex flex-1 flex-col items-center justify-center text-center">
          <div className="rounded-[24px] border border-white/15 bg-white/10 p-3 shadow-[0_12px_50px_-20px_rgba(0,0,0,0.45)] backdrop-blur">
            <span className="grid size-24 place-items-center rounded-3xl bg-navy-foreground/10 ring-1 ring-brand-teal/40">
              <ShieldCheck className="size-14 text-brand-teal" />
            </span>
          </div>
          <h1 className="mt-8 text-4xl font-extrabold tracking-tight">
            FinShield <span className="text-brand-teal">AI</span>
          </h1>
          <p className="mt-3 max-w-xs text-sm text-navy-foreground/75">
            AI powered protection against scam SMS, phishing links, fake QR codes and fraudulent UPI
            transactions.
          </p>

          <ul className="mt-8 w-full space-y-3 rounded-2xl border border-white/10 bg-white/10 p-4 text-left text-sm text-navy-foreground/85 shadow-lg backdrop-blur">
            <li className="flex items-center gap-3">
              <MessageSquareWarning className="size-4 text-brand-teal" /> Instant SMS scam detection
            </li>
            <li className="flex items-center gap-3">
              <ScanLine className="size-4 text-brand-teal" /> Website and link risk scoring
            </li>
            <li className="flex items-center gap-3">
              <QrCode className="size-4 text-brand-teal" /> QR and UPI transaction checks
            </li>
          </ul>
        </div>

        <div className="relative mt-10 space-y-3">
          <Button
            asChild
            className="w-full rounded-2xl bg-brand-teal text-navy shadow-lg hover:bg-brand-teal/90"
          >
            <Link to="/login">Get Started</Link>
          </Button>
          <p className="text-center text-xs text-navy-foreground/70">
            Already protected? Sign in to continue.
          </p>
        </div>
      </div>
    </Phone>
  );
}
