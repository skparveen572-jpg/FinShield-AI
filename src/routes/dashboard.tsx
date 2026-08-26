import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  Bell,
  Bot,
  Flag,
  Globe,
  LogOut,
  MessageSquareText,
  QrCode,
  ReceiptText,
  Settings,
  ShieldAlert,
  ShieldCheck,
  BarChart3,
} from "lucide-react";
import { Phone, BrandMark } from "@/components/app/shell";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { getSession } from "@/lib/local-auth";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — FinShield AI" },
      {
        name: "description",
        content:
          "Your scam protection overview: total scans, frauds detected, trust score and quick scan actions.",
      },
      { property: "og:title", content: "Dashboard — FinShield AI" },
      {
        property: "og:description",
        content: "Track scans, frauds detected and your personal trust score.",
      },
    ],
  }),
  component: Dashboard,
});

const stats = [
  { label: "Total Scans", value: "0", tone: "text-foreground" },
  { label: "Frauds Detected", value: "0", tone: "text-danger" },
  { label: "Safe Transactions", value: "0", tone: "text-success" },
  { label: "Trust Score", value: "0%", tone: "text-primary" },
];

const actions = [
  { to: "/scan-sms", label: "Scan SMS", icon: MessageSquareText, color: "text-success" },
  { to: "/scan-url", label: "Scan Website", icon: Globe, color: "text-primary" },
  { to: "/scan-qr", label: "Scan QR Code", icon: QrCode, color: "text-danger" },
  { to: "/transaction", label: "Analyze Transaction", icon: ReceiptText, color: "text-warning" },
  { to: "/assistant", label: "AI Assistant", icon: Bot, color: "text-primary" },
  { to: "/report", label: "Report Scam", icon: Flag, color: "text-danger" },
] as const;

const activity = [
  {
    title: "SMS from 970xxxxxxx",
    status: "Safe",
    tone: "text-success",
    time: "2 min ago",
    safe: true,
  },
  {
    title: "Website paytm-security-login.xyz",
    status: "Phishing Detected",
    tone: "text-danger",
    time: "15 min ago",
    safe: false,
  },
  { title: "QR – ABC Traders", status: "Safe", tone: "text-success", time: "1 hr ago", safe: true },
];

const notifications = [
  {
    title: "Phishing alert detected",
    details: "A suspicious payment page was blocked.",
    tone: "text-danger",
    icon: ShieldAlert,
  },
  {
    title: "Safe transaction confirmed",
    details: "Your recent UPI payment was verified.",
    tone: "text-success",
    icon: ShieldCheck,
  },
  {
    title: "Security tip",
    details: "Enable biometric lock for faster, safer access.",
    tone: "text-primary",
    icon: ShieldCheck,
  },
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

function readScanCount() {
  if (typeof window === "undefined") return 0;
  try {
    const raw = window.localStorage.getItem("finshield.scan-count");
    return raw ? Number(raw) || 0 : 0;
  } catch {
    return 0;
  }
}

function Dashboard() {
  const router = useRouter();
  const [session, setSession] = useState<{ name: string; email: string } | null>(null);
  const [scanCount, setScanCount] = useState(0);

  useEffect(() => {
    setSession(getSession());
    setScanCount(readScanCount());
  }, []);

  const prefetchRoute = (path: string) => {
    void router.preloadRoute({ to: path });
  };

  return (
    <Phone>
      <header className="flex items-center justify-between bg-[linear-gradient(135deg,_rgba(13,27,49,1),_rgba(31,41,95,1))] px-4 py-4 text-navy-foreground">
        <BrandMark />
        <div className="flex items-center gap-3">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                className="rounded-full bg-white/10 p-2 text-white/90 transition hover:bg-white/20"
                aria-label="Notifications"
              >
                <Bell className="size-4" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80">
              <DropdownMenuLabel>
                <p className="text-sm font-semibold">Notifications</p>
                <p className="text-xs text-muted-foreground">Recent alerts and activity</p>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              {notifications.map((notification) => (
                <DropdownMenuItem
                  key={notification.title}
                  className="flex flex-col gap-1 rounded-lg px-3 py-2 text-left hover:bg-muted"
                >
                  <div className="flex items-center gap-2">
                    <notification.icon className={`size-4 ${notification.tone}`} />
                    <p className="text-sm font-semibold">{notification.title}</p>
                  </div>
                  <p className="text-xs text-muted-foreground">{notification.details}</p>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger
              aria-label="Open profile menu"
              className="grid size-8 place-items-center rounded-full bg-navy-foreground/15 text-sm font-semibold outline-none transition-all hover:bg-navy-foreground/25 focus-visible:ring-2 focus-visible:ring-brand-teal"
            >
              {getInitials(session?.name)}
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52">
              <DropdownMenuLabel>
                <p className="text-sm font-semibold">{session?.name ?? "FinShield User"}</p>
                <p className="text-xs font-normal text-muted-foreground">
                  {session?.email ?? "user@example.com"}
                </p>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link to="/settings">
                  <Settings className="size-4" /> Settings
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild className="text-danger focus:text-danger">
                <Link to="/login">
                  <LogOut className="size-4" /> Logout
                </Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      <div className="px-4 pt-5">
        <p className="text-sm text-muted-foreground">Welcome back,</p>
        <h1 className="text-xl font-bold">{session?.name ?? "FinShield User"} 👋</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Your protection is active and your latest checks look healthy.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 px-4 pt-4 sm:grid-cols-4">
        {stats.map((s) => (
          <div
            key={s.label}
            className="rounded-2xl border border-border/70 bg-card p-3 text-center shadow-card"
          >
            <p className="text-[11px] leading-tight text-muted-foreground">{s.label}</p>
            <p className={`mt-1 text-xl font-extrabold ${s.tone}`}>
              {s.label === "Total Scans" ? scanCount : s.value}
            </p>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between px-4 pt-6">
        <h2 className="text-sm font-semibold">Quick Actions</h2>
        <Link to="/analytics" className="flex items-center gap-1 text-xs font-medium text-primary">
          <BarChart3 className="size-3.5" /> Analytics
        </Link>
      </div>

      <div className="grid grid-cols-3 gap-3 px-4 pt-3">
        {actions.map((a) => (
          <Link
            key={a.to}
            to={a.to}
            onMouseEnter={() => prefetchRoute(a.to)}
            onFocus={() => prefetchRoute(a.to)}
            className="flex flex-col items-center gap-2 rounded-2xl border border-border/70 bg-card px-2 py-4 text-center shadow-card transition-all hover:-translate-y-0.5 hover:bg-accent"
          >
            <a.icon className={`size-5 ${a.color}`} />
            <span className="text-[11px] font-medium leading-tight">{a.label}</span>
          </Link>
        ))}
      </div>

      <div className="px-4 pb-8 pt-6">
        <h2 className="mb-2 text-sm font-semibold">Recent Activity</h2>
        <ul className="divide-y overflow-hidden rounded-2xl border border-border/70 bg-card shadow-card">
          {activity.map((a) => (
            <li
              key={a.title}
              className="flex items-center gap-3 px-3 py-3 transition-colors hover:bg-accent/50"
            >
              {a.safe ? (
                <ShieldCheck className="size-4 shrink-0 text-success" />
              ) : (
                <ShieldAlert className="size-4 shrink-0 text-danger" />
              )}
              <span className="flex-1 truncate text-sm">{a.title}</span>
              <span className={`text-xs font-semibold ${a.tone}`}>{a.status}</span>
              <span className="w-16 shrink-0 text-right text-[11px] text-muted-foreground">
                {a.time}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </Phone>
  );
}
