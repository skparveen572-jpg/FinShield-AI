import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Eye, EyeOff, Fingerprint, Lock, Mail, ShieldCheck } from "lucide-react";
import { Phone, BrandMark } from "@/components/app/shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { hasStoredUsers, loginUser, requestPasswordReset, biometricLogin } from "@/lib/local-auth";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Login — FinShield AI Scam Detection" },
      {
        name: "description",
        content:
          "Sign in to FinShield AI to scan SMS, websites, QR codes and UPI transactions for financial scams.",
      },
      { property: "og:title", content: "Login — FinShield AI" },
      {
        property: "og:description",
        content: "Sign in to your AI powered scam protection dashboard.",
      },
    ],
  }),
  component: Login,
});

function isGmailAddress(value: string) {
  return /^[^@]+@gmail\.com$/i.test(value.trim());
}

function Login() {
  const navigate = useNavigate();
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [email, setEmail] = useState("");

  const storedUsersMessage = hasStoredUsers()
    ? ""
    : "Create an account first to start using FinShield AI.";

  return (
    <Phone>
      <div className="relative overflow-hidden bg-navy px-6 pb-10 pt-12 text-navy-foreground">
        <div className="absolute -right-16 -top-16 size-52 rounded-full bg-brand-teal/10" />
        <div className="relative">
          <span className="grid size-16 place-items-center rounded-2xl bg-navy-foreground/10 ring-1 ring-brand-teal/40">
            <ShieldCheck className="size-9 text-brand-teal" />
          </span>
          <h1 className="mt-5 text-3xl font-extrabold tracking-tight">
            FinShield <span className="text-brand-teal">AI</span>
          </h1>
          <p className="mt-1 text-sm text-navy-foreground/70">
            AI Powered Financial Scam Detection
          </p>
        </div>
      </div>

      <div className="flex-1 px-6 py-8">
        <div className="mb-6 flex flex-col items-center gap-1">
          <BrandMark />
          <p className="text-sm text-muted-foreground">Welcome Back!</p>
        </div>

        <form
          className="space-y-4"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            const data = new FormData(e.currentTarget);
            const emailValue = String(data.get("email") ?? "").trim();
            const password = String(data.get("password") ?? "");
            if (!emailValue.includes("@")) {
              setInfo("");
              setError("Enter a valid email address.");
              return;
            }
            if (!isGmailAddress(emailValue)) {
              setInfo("");
              setError("Check the email ID.");
              return;
            }
            if (password.length < 6) {
              setInfo("");
              setError("Enter a valid email and a password of at least 6 characters.");
              return;
            }
            const result = loginUser(emailValue, password);
            if (!result.ok) {
              setInfo("");
              setError(result.error ?? "Login failed.");
              return;
            }
            setError("");
            setInfo("");
            navigate({ to: "/dashboard" });
          }}
        >
          <div className="space-y-1.5">
            <Label htmlFor="email">Email</Label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="you@gmail.com"
                className="pl-9"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="password">Password</Label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="password"
                name="password"
                type={show ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Enter your password"
                className="px-9"
              />
              <button
                type="button"
                aria-label={show ? "Hide password" : "Show password"}
                onClick={() => setShow((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              >
                {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
          </div>
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-card p-3 text-sm text-muted-foreground">
            <div>
              <p className="text-xs font-semibold text-foreground">Biometric login</p>
              <p className="text-[11px]">Use fingerprint or face unlock for faster access.</p>
            </div>
            <Button
              type="button"
              variant="outline"
              className="shrink-0 flex items-center gap-2 px-3 py-2"
              onClick={() => {
                setError("");
                setInfo("");
                const emailValue = email.trim();
                if (!emailValue.includes("@") || !isGmailAddress(emailValue)) {
                  setError("Check the email ID. Use your registered Gmail address.");
                  return;
                }
                const result = biometricLogin(emailValue);
                if (!result.ok) {
                  setError(result.error ?? "Biometric login failed.");
                  return;
                }
                setInfo("Biometric login successful. Redirecting to your dashboard...");
                navigate({ to: "/dashboard" });
              }}
            >
              <Fingerprint className="size-4" /> Use biometric
            </Button>
          </div>

          <div className="flex items-center justify-between text-sm">
            <label className="flex items-center gap-2 text-muted-foreground">
              <Checkbox id="remember" /> Remember Me
            </label>
            <button
              type="button"
              onClick={() => {
                setError("");
                setInfo("");
                const emailValue = email.trim();
                if (!emailValue.includes("@") || !isGmailAddress(emailValue)) {
                  setError("Check the email ID. Use your registered Gmail address.");
                  return;
                }
                const result = requestPasswordReset(emailValue);
                if (!result.ok) {
                  setError(result.error ?? "Unable to process password reset request.");
                  return;
                }
                setInfo("A password reset link has been sent to your registered email.");
              }}
              className="font-medium text-primary"
            >
              Forgot Password?
            </button>
          </div>

          {error ? <p className="text-sm text-danger">{error}</p> : null}
          {info ? <p className="text-sm text-success">{info}</p> : null}
          {storedUsersMessage ? (
            <p className="text-sm text-muted-foreground">{storedUsersMessage}</p>
          ) : null}

          <Button type="submit" className="w-full">
            Login
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Don&apos;t have an account?{" "}
          <Link to="/register" className="font-semibold text-primary">
            Register here
          </Link>
        </p>
      </div>
    </Phone>
  );
}
