import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Bell, LogOut, Lock, ShieldCheck, UserRound } from "lucide-react";
import { Phone, TopBar } from "@/components/app/shell";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { getSession } from "@/lib/local-auth";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Settings — FinShield AI" },
      {
        name: "description",
        content:
          "Manage your FinShield AI profile, scam alert notifications, security preferences and account sign out.",
      },
      { property: "og:title", content: "Settings — FinShield AI" },
      {
        property: "og:description",
        content: "Profile, alerts and security preferences for your FinShield AI account.",
      },
    ],
  }),
  component: Settings,
});

const toggles = [
  {
    label: "Scam alert notifications",
    desc: "Push alerts for high risk activity",
    icon: Bell,
    on: true,
  },
  {
    label: "Auto-scan links",
    desc: "Check links as soon as you paste them",
    icon: ShieldCheck,
    on: true,
  },
  { label: "Biometric lock", desc: "Require fingerprint to open the app", icon: Lock, on: false },
];

function getInitials(name?: string) {
  if (!name) return "DP";
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

function Settings() {
  const [session, setSession] = useState<{ name: string; email: string } | null>(null);

  useEffect(() => {
    setSession(getSession());
  }, []);

  return (
    <Phone>
      <TopBar title="Settings" />

      <div className="px-4 pt-5">
        <div className="flex items-center gap-3 rounded-xl border bg-card p-4 shadow-card">
          <span className="grid size-12 place-items-center rounded-full bg-navy text-base font-semibold text-navy-foreground">
            {getInitials(session?.name)}
          </span>
          <div className="min-w-0">
            <p className="truncate font-semibold">{session?.name ?? "FinShield User"}</p>
            <p className="truncate text-xs text-muted-foreground">
              {session?.email ?? "user@example.com"}
            </p>
          </div>
          <UserRound className="ml-auto size-5 text-muted-foreground" />
        </div>
      </div>

      <div className="px-4 pt-5">
        <h2 className="mb-2 text-sm font-semibold">Preferences</h2>
        <ul className="divide-y rounded-xl border bg-card shadow-card">
          {toggles.map((t) => (
            <li key={t.label} className="flex items-center gap-3 px-3 py-3">
              <t.icon className="size-5 text-primary" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium leading-tight">{t.label}</p>
                <p className="text-xs text-muted-foreground">{t.desc}</p>
              </div>
              <Switch defaultChecked={t.on} />
            </li>
          ))}
        </ul>
      </div>

      <div className="px-4 pb-8 pt-6">
        <Button asChild variant="destructive" className="w-full">
          <Link to="/login">
            <LogOut className="size-4" /> Log out
          </Link>
        </Button>
      </div>
    </Phone>
  );
}
