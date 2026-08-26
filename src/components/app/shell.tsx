import { Link } from "@tanstack/react-router";
import { ChevronLeft, ShieldCheck } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Phone({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className="flex min-h-screen justify-center bg-[radial-gradient(circle_at_top,_rgba(120,119,198,0.15),_transparent_45%)] bg-muted/60 px-0 py-0 sm:px-4 sm:py-8">
      <div
        className={cn(
          "flex w-full max-w-md flex-col overflow-hidden border border-border/70 bg-background shadow-float sm:rounded-[28px]",
          className,
        )}
      >
        {children}
      </div>
    </div>
  );
}

export function TopBar({ title, back = "/dashboard" }: { title: string; back?: string }) {
  return (
    <header className="flex items-center gap-2 bg-[linear-gradient(135deg,_rgba(13,27,49,1),_rgba(31,41,95,1))] px-4 py-4 text-navy-foreground">
      <Link
        to={back}
        className="flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1.5 text-sm font-medium transition-all hover:bg-white/20"
      >
        <ChevronLeft className="size-4" />
        Back
      </Link>
      <h1 className="flex-1 pr-14 text-center text-base font-semibold">{title}</h1>
    </header>
  );
}

export function BrandMark({ size = "md" }: { size?: "md" | "lg" }) {
  return (
    <div className="flex items-center gap-2">
      <span
        className={cn(
          "grid place-items-center rounded-xl bg-navy text-navy-foreground",
          size === "lg" ? "size-11" : "size-8",
        )}
      >
        <ShieldCheck className={size === "lg" ? "size-6" : "size-4"} />
      </span>
      <span className={cn("font-extrabold tracking-tight", size === "lg" ? "text-2xl" : "text-lg")}>
        FinShield <span className="text-brand-teal">AI</span>
      </span>
    </div>
  );
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="px-4 py-3">
      <h2 className="mb-2 text-sm font-semibold text-foreground">{title}</h2>
      {children}
    </section>
  );
}

type Tone = "safe" | "warning" | "danger" | "info";

const toneMap: Record<Tone, { box: string; text: string }> = {
  safe: { box: "bg-success-soft border-success/30", text: "text-success" },
  warning: { box: "bg-warning-soft border-warning/40", text: "text-warning" },
  danger: { box: "bg-danger-soft border-danger/30", text: "text-danger" },
  info: { box: "bg-info-soft border-primary/25", text: "text-primary" },
};

export function ToneCard({
  tone,
  children,
  className,
}: {
  tone: Tone;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("rounded-xl border p-4", toneMap[tone].box, className)}>{children}</div>
  );
}

export function toneText(tone: Tone) {
  return toneMap[tone].text;
}

export function riskTone(score: number): Tone {
  if (score >= 70) return "danger";
  if (score >= 40) return "warning";
  return "safe";
}

export function riskLabel(score: number) {
  if (score >= 70) return "Very High Risk";
  if (score >= 40) return "Medium Risk";
  return "Low Risk";
}
