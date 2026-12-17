import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { Link } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  BarChart3,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Logo } from "@/components/logo";

const loginSchema = z.object({
  email: z
    .string()
    .min(1, "Email address is required")
    .email("Enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  remember: z.boolean(),
});

type LoginForm = z.infer<typeof loginSchema>;

const highlights = [
  {
    icon: ShieldCheck,
    title: "Bank-grade security",
    description: "MFA, session controls and encrypted data at rest.",
  },
  {
    icon: BarChart3,
    title: "Financial intelligence",
    description: "Live analytics, budgets and savings goals.",
  },
  {
    icon: Sparkles,
    title: "AI banking assistant",
    description: "Customer-specific insights, available on demand.",
  },
];

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState<"idle" | "submitting" | "success">(
    "idle",
  );

  const {
    control,
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "", remember: true },
  });

  function onSubmit(_data: LoginForm) {
    setStatus("submitting");
    window.setTimeout(() => setStatus("success"), 900);
  }

  function fillDemoCredentials() {
    setValue("email", "demo@nexusbank.com", { shouldValidate: true });
    setValue("password", "NexusDemo2026", { shouldValidate: true });
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      {/* ================= Brand panel ================= */}
      <aside className="relative hidden overflow-hidden bg-navy-900 px-12 py-10 text-white lg:flex lg:flex-col lg:justify-between">
        {/* Decorative glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-brand-500/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-40 -right-24 h-[28rem] w-[28rem] rounded-full bg-brand-700/30 blur-3xl"
        />
        {/* Faint grid */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,.7) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.7) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />

        <div className="relative">
          <Logo />
        </div>

        <div className="relative max-w-lg space-y-6">
          <Badge
            variant="secondary"
            className="border-white/15 bg-white/10 px-3 py-1 text-white hover:bg-white/10"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            AI-Powered Financial Intelligence
          </Badge>

          <h1 className="text-4xl font-semibold leading-[1.15] tracking-tight xl:text-[2.75rem]">
            Your money,{" "}
            <span className="text-brand-400">intelligently</span> managed.
          </h1>

          <p className="max-w-md text-base leading-relaxed text-navy-200">
            Secure transfers, real-time analytics and a personal AI assistant —
            everything you need to understand and grow your finances, in one
            premium banking experience.
          </p>

          <ul className="space-y-4 pt-2">
            {highlights.map(({ icon: Icon, title, description }) => (
              <li key={title} className="flex items-start gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/10 text-brand-300 ring-1 ring-white/10">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span>
                  <span className="block text-sm font-semibold text-white">
                    {title}
                  </span>
                  <span className="block text-sm leading-relaxed text-navy-300">
                    {description}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative space-y-3">
          <Separator className="bg-white/10" />
          <p className="flex items-start gap-2 pt-1 text-xs leading-relaxed text-navy-300">
            <Lock
              className="mt-0.5 h-3.5 w-3.5 shrink-0"
              aria-hidden="true"
            />
            This is a simulated banking environment built for educational and
            portfolio purposes. No real accounts or money are involved.
          </p>
          <p className="text-xs text-navy-400">
            © 2026 NEXUS BANK · Fictional data only
          </p>
        </div>
      </aside>

      {/* ================= Sign-in panel ================= */}
      <main className="flex flex-col px-5 py-6 sm:px-10">
        <header className="flex items-center justify-between gap-4">
          <Logo className="lg:hidden" />
          <a
            href="#help"
            className="ml-auto text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
          >
            Need help?
          </a>
        </header>

        <div className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-[440px]">
            <Card className="border-border/70 shadow-[0_20px_60px_-30px_rgba(20,33,61,0.45)]">
              <CardHeader className="space-y-2.5 pb-6">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
                  <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                </span>
                <CardTitle className="text-2xl tracking-tight">
                  Welcome back
                </CardTitle>
                <CardDescription>
                  Sign in to your NEXUS BANK account to continue.
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-5">
                {status === "success" && (
                  <Alert variant="success">
                    <CheckCircle2 aria-hidden="true" />
                    <AlertTitle>Demo sign-in successful</AlertTitle>
                    <AlertDescription>
                      Authentication is simulated — no credentials were
                      verified.{" "}
                      <Link
                        to="/mfa-verification"
                        className="font-medium underline-offset-4 hover:underline"
                      >
                        Continue to MFA verification →
                      </Link>
                    </AlertDescription>
                  </Alert>
                )}

                <div className="flex items-start gap-2.5 rounded-lg bg-muted px-3.5 py-3 text-xs leading-relaxed text-muted-foreground">
                  <Sparkles
                    className="mt-px h-3.5 w-3.5 shrink-0 text-brand-500"
                    aria-hidden="true"
                  />
                  <span>
                    <strong className="font-semibold text-foreground">
                      Demo environment.
                    </strong>{" "}
                    Use any valid email with an 8+ character password, or fill
                    the demo credentials below.
                  </span>
                </div>

                <form
                  onSubmit={handleSubmit(onSubmit)}
                  className="space-y-4"
                  noValidate
                >
                  <div className="space-y-1.5">
                    <Label htmlFor="email">Email address</Label>
                    <div className="relative">
                      <Mail
                        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/70"
                        aria-hidden="true"
                      />
                      <Input
                        id="email"
                        type="email"
                        autoComplete="email"
                        placeholder="you@nexusbank.com"
                        className="pl-10"
                        aria-invalid={errors.email ? true : undefined}
                        {...register("email")}
                      />
                    </div>
                    {errors.email && (
                      <p className="text-xs font-medium text-destructive">
                        {errors.email.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="password">Password</Label>
                      <a
                        href="#forgot"
                        className="text-xs font-medium text-primary transition-colors hover:text-brand-700 hover:underline"
                      >
                        Forgot password?
                      </a>
                    </div>
                    <div className="relative">
                      <Lock
                        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/70"
                        aria-hidden="true"
                      />
                      <Input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        autoComplete="current-password"
                        placeholder="••••••••"
                        className="pl-10 pr-11"
                        aria-invalid={errors.password ? true : undefined}
                        {...register("password")}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
                        }
                        className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <Eye className="h-4 w-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                    {errors.password && (
                      <p className="text-xs font-medium text-destructive">
                        {errors.password.message}
                      </p>
                    )}
                  </div>

                  <Controller
                    control={control}
                    name="remember"
                    render={({ field }) => (
                      <label
                        htmlFor="remember"
                        className="flex cursor-pointer items-center gap-2.5 text-sm text-muted-foreground"
                      >
                        <Checkbox
                          id="remember"
                          checked={field.value}
                          onCheckedChange={(value) =>
                            field.onChange(value === true)
                          }
                          onBlur={field.onBlur}
                        />
                        Remember me for 30 days
                      </label>
                    )}
                  />

                  <Button
                    type="submit"
                    size="lg"
                    className="w-full"
                    disabled={status === "submitting"}
                  >
                    {status === "submitting" ? (
                      <>
                        <Loader2 className="animate-spin" aria-hidden="true" />
                        Signing in…
                      </>
                    ) : (
                      "Sign in"
                    )}
                  </Button>

                  <div className="relative py-1">
                    <Separator />
                    <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-card px-2.5 text-xs text-muted-foreground">
                      or
                    </span>
                  </div>

                  <Button
                    type="button"
                    variant="outline"
                    size="lg"
                    className="w-full"
                    onClick={fillDemoCredentials}
                  >
                    Use demo credentials
                  </Button>
                </form>

                <p className="flex items-start gap-2 rounded-lg border border-border/70 bg-background px-3.5 py-3 text-xs leading-relaxed text-muted-foreground">
                  <ShieldCheck
                    className="mt-px h-4 w-4 shrink-0 text-brand-600"
                    aria-hidden="true"
                  />
                  Protected by multi-factor authentication. This portfolio
                  project simulates banking — it never connects to real
                  financial systems.
                </p>
              </CardContent>
            </Card>

            <p className="mt-6 text-center text-sm text-muted-foreground">
              Don&apos;t have access yet?{" "}
              <a
                href="#invite"
                className="font-medium text-primary hover:text-brand-700 hover:underline"
              >
                Ask your relationship manager
              </a>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
