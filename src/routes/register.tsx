import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Lock, Mail, Phone as PhoneIcon, User } from "lucide-react";
import { z } from "zod";
import { Phone, BrandMark } from "@/components/app/shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { registerUser } from "@/lib/local-auth";

function isGmailAddress(value: string) {
  return /^[^@]+@gmail\.com$/i.test(value.trim());
}

export const Route = createFileRoute("/register")({
  head: () => ({
    meta: [
      { title: "Create Account — FinShield AI" },
      {
        name: "description",
        content:
          "Register a free FinShield AI account to start detecting phishing SMS, fake websites and fraudulent UPI transactions.",
      },
      { property: "og:title", content: "Create Account — FinShield AI" },
      {
        property: "og:description",
        content: "Sign up for AI powered financial scam protection in under a minute.",
      },
    ],
  }),
  component: Register,
});

const schema = z
  .object({
    name: z.string().trim().min(2, "Enter your full name").max(80),
    email: z
      .string()
      .trim()
      .email("Enter a valid email address")
      .max(255)
      .refine(isGmailAddress, { message: "Check the email ID." }),
    phone: z
      .string()
      .trim()
      .regex(/^[0-9]{10}$/, "Enter a valid 10-digit mobile number"),
    password: z.string().min(8, "Password must be at least 8 characters").max(72),
    confirm: z.string(),
    terms: z.literal(true, {
      errorMap: () => ({ message: "Please accept the terms to continue" }),
    }),
  })
  .refine((v) => v.password === v.confirm, {
    path: ["confirm"],
    message: "Passwords do not match",
  });

type Errors = Partial<Record<string, string>>;

function strengthOf(pw: string) {
  let s = 0;
  if (pw.length >= 8) s++;
  if (/[A-Z]/.test(pw)) s++;
  if (/[0-9]/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  return s;
}

function Register() {
  const navigate = useNavigate();
  const [errors, setErrors] = useState<Errors>({});
  const [password, setPassword] = useState("");
  const [terms, setTerms] = useState(false);
  const strength = strengthOf(password);
  const strengthText = ["Too weak", "Weak", "Fair", "Strong", "Very strong"][strength];

  return (
    <Phone>
      <header className="bg-navy px-6 pb-8 pt-10 text-navy-foreground">
        <BrandMark size="lg" />
        <h1 className="mt-4 text-2xl font-bold">Create your account</h1>
        <p className="mt-1 text-sm text-navy-foreground/70">
          Join FinShield AI and stay one step ahead of scammers.
        </p>
      </header>

      <form
        className="flex-1 space-y-4 px-6 py-7"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          const parsed = schema.safeParse({
            name: String(data.get("name") ?? ""),
            email: String(data.get("email") ?? ""),
            phone: String(data.get("phone") ?? ""),
            password: String(data.get("password") ?? ""),
            confirm: String(data.get("confirm") ?? ""),
            terms,
          });
          if (!parsed.success) {
            const next: Errors = {};
            for (const issue of parsed.error.issues) next[String(issue.path[0])] = issue.message;
            setErrors(next);
            return;
          }
          const created = registerUser({
            name: parsed.data.name,
            email: parsed.data.email,
            phone: parsed.data.phone,
            password: parsed.data.password,
          });
          if (!created.ok) {
            setErrors({ email: created.error });
            return;
          }
          setErrors({});
          navigate({ to: "/login" });
        }}
      >
        <Field label="Full Name" error={errors.name}>
          <User className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input name="name" placeholder="Your Name" className="pl-9" maxLength={80} />
        </Field>

        <Field label="Email" error={errors.email}>
          <Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            name="email"
            type="email"
            placeholder="you@example.com"
            className="pl-9"
            maxLength={255}
          />
        </Field>

        <Field label="Mobile Number" error={errors.phone}>
          <PhoneIcon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            name="phone"
            inputMode="numeric"
            placeholder="9700000000"
            className="pl-9"
            maxLength={10}
          />
        </Field>

        <Field label="Password" error={errors.password}>
          <Lock className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            name="password"
            type="password"
            placeholder="Create a password"
            className="pl-9"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            maxLength={72}
          />
        </Field>

        <div className="flex items-center gap-2">
          <div className="flex h-1.5 flex-1 gap-1">
            {[0, 1, 2, 3].map((i) => (
              <span
                key={i}
                className={
                  "h-full flex-1 rounded-full " +
                  (i < strength
                    ? strength <= 1
                      ? "bg-danger"
                      : strength === 2
                        ? "bg-warning"
                        : "bg-success"
                    : "bg-border")
                }
              />
            ))}
          </div>
          <span className="text-xs text-muted-foreground">{strengthText}</span>
        </div>

        <Field label="Confirm Password" error={errors.confirm}>
          <Lock className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            name="confirm"
            type="password"
            placeholder="Re-enter password"
            className="pl-9"
            maxLength={72}
          />
        </Field>

        <div className="space-y-1">
          <label className="flex items-start gap-2 text-sm text-muted-foreground">
            <Checkbox
              checked={terms}
              onCheckedChange={(v) => setTerms(v === true)}
              className="mt-0.5"
            />
            <span>
              I agree to the <span className="font-medium text-primary">Terms of Service</span> and{" "}
              <span className="font-medium text-primary">Privacy Policy</span>.
            </span>
          </label>
          {errors.terms ? <p className="text-sm text-danger">{errors.terms}</p> : null}
        </div>

        <Button type="submit" className="w-full">
          Create Account
        </Button>

        <p className="text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-primary">
            Login here
          </Link>
        </p>
      </form>
    </Phone>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      <div className="relative">{children}</div>
      {error ? <p className="text-sm text-danger">{error}</p> : null}
    </div>
  );
}
