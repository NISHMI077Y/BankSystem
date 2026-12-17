import { useEffect, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { z } from "zod";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Loader2,
  RotateCw,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { OtpInput } from "@/components/ui/otp-input";
import { Separator } from "@/components/ui/separator";
import { Logo } from "@/components/logo";
import {
  MOCK_MASKED_CONTACT,
  MOCK_MFA_CODE,
  RESEND_COOLDOWN_SECONDS,
} from "@/mocks/auth.mock";
import { resendMfaCode, verifyMfaCode } from "@/services/auth.service";
import type { VerifyMfaRequest } from "@/types/auth.types";

const mfaSchema = z.object({
  code: z
    .string()
    .regex(/^\d{6}$/, "Enter all six digits of the verification code"),
  trustDevice: z.boolean(),
});

type MfaForm = z.infer<typeof mfaSchema>;

function formatCountdown(seconds: number) {
  return `0:${String(seconds).padStart(2, "0")}`;
}

export default function MfaVerificationPage() {
  const [verified, setVerified] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(RESEND_COOLDOWN_SECONDS);
  const [resendNotice, setResendNotice] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    setError,
    setValue,
    formState: { errors },
  } = useForm<MfaForm>({
    resolver: zodResolver(mfaSchema),
    defaultValues: { code: "", trustDevice: false },
  });

  /* ---------- mock verification (server state via TanStack Query) ---------- */

  const verifyMutation = useMutation({
    mutationFn: (request: VerifyMfaRequest) => verifyMfaCode(request),
    onSuccess: (result) => {
      if (result.status === "verified") {
        setVerified(true);
      } else {
        setError("code", { type: "server", message: result.message });
      }
    },
  });

  const resendMutation = useMutation({
    mutationFn: resendMfaCode,
    onSuccess: (result) => {
      setResendNotice(result.message);
      setValue("code", "");
      setSecondsLeft(RESEND_COOLDOWN_SECONDS);
    },
  });

  /* ---------- resend countdown ---------- */

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((current) => (current <= 1 ? 0 : current - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [secondsLeft]);

  function onSubmit(data: MfaForm) {
    verifyMutation.mutate({
      code: data.code,
      trustDevice: data.trustDevice,
    });
  }

  const busy = verifyMutation.isPending || verified;
  const codeError = errors.code?.message;

  /* --------------------------------- UI --------------------------------- */

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-navy-900 text-white">
      {/* Decorative glows (same language as the login screen) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-brand-500/25 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 -right-24 h-[28rem] w-[28rem] rounded-full bg-brand-700/30 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,.7) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.7) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />

      <header className="relative z-10 px-5 pt-6 sm:px-10">
        <Logo />
      </header>

      <main className="relative z-10 flex flex-1 items-center justify-center px-5 py-8 sm:px-10">
        <div className="w-full max-w-[460px]">
          <Card className="border-border/70 text-foreground shadow-[0_20px_60px_-30px_rgba(0,0,0,0.6)]">
            <CardHeader className="space-y-2.5 pb-6">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
                <Smartphone className="h-5 w-5" aria-hidden="true" />
              </span>
              <CardTitle className="text-2xl tracking-tight">
                Verify your identity
              </CardTitle>
              <CardDescription>
                We&apos;ve sent a 6-digit verification code to{" "}
                <span className="font-medium text-foreground">
                  {MOCK_MASKED_CONTACT}
                </span>
                . Enter it below to continue.
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-5">
              {verified && (
                <Alert variant="success">
                  <CheckCircle2 aria-hidden="true" />
                  <AlertTitle>Verification successful (simulated)</AlertTitle>
                    <AlertDescription>
                      The mock verifier accepted your code — no real
                      authentication occurred. The customer dashboard is the
                      next screen.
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
                  No code was really sent — use{" "}
                  <strong className="font-semibold text-foreground">
                    {MOCK_MFA_CODE}
                  </strong>{" "}
                  to pass verification.
                </span>
              </div>

              <form
                onSubmit={handleSubmit(onSubmit)}
                className="space-y-5"
                noValidate
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="otp-digit-1"
                      className="text-sm font-medium text-foreground"
                    >
                      Verification code
                    </label>
                    <span className="text-xs text-muted-foreground">
                      6 digits
                    </span>
                  </div>

                  <Controller
                    control={control}
                    name="code"
                    render={({ field }) => (
                      <OtpInput
                        id="otp-digit-1"
                        name="otp"
                        value={field.value}
                        onChange={field.onChange}
                        onBlur={field.onBlur}
                        disabled={busy}
                        invalid={Boolean(codeError)}
                        autoFocus
                        ariaLabel="Verification code"
                      />
                    )}
                  />

                  {codeError ? (
                    <p
                      role="alert"
                      className="flex items-center gap-1.5 text-xs font-medium text-destructive"
                    >
                      <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      {codeError}
                    </p>
                  ) : (
                    <p className="text-xs text-muted-foreground">
                      Enter the code exactly as received. You can paste the
                      full code.
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                  <span className="text-muted-foreground">
                    Didn&apos;t receive a code?
                  </span>
                  {secondsLeft > 0 ? (
                    <span
                      className="text-xs font-medium tabular-nums text-muted-foreground"
                      aria-live="polite"
                    >
                      Resend code in {formatCountdown(secondsLeft)}
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => resendMutation.mutate()}
                      disabled={resendMutation.isPending}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-primary transition-colors hover:text-brand-700 hover:underline disabled:pointer-events-none disabled:opacity-50"
                    >
                      <RotateCw
                        className={
                          resendMutation.isPending ? "h-3.5 w-3.5 animate-spin" : "h-3.5 w-3.5"
                        }
                        aria-hidden="true"
                      />
                      {resendMutation.isPending
                        ? "Sending…"
                        : "Resend code"}
                    </button>
                  )}
                </div>

                {resendNotice && (
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {resendNotice}
                  </p>
                )}

                <Controller
                  control={control}
                  name="trustDevice"
                  render={({ field }) => (
                    <label
                      htmlFor="trust-device"
                      className="flex cursor-pointer items-center gap-2.5 text-sm text-muted-foreground"
                    >
                      <Checkbox
                        id="trust-device"
                        checked={field.value}
                        onCheckedChange={(checked) =>
                          field.onChange(checked === true)
                        }
                        onBlur={field.onBlur}
                        disabled={busy}
                      />
                      Trust this device for 30 days
                    </label>
                  )}
                />

                <Button
                  type="submit"
                  size="lg"
                  className="w-full"
                  disabled={busy}
                >
                  {verifyMutation.isPending ? (
                    <>
                      <Loader2 className="animate-spin" aria-hidden="true" />
                      Verifying…
                    </>
                  ) : verified ? (
                    <>
                      <CheckCircle2 aria-hidden="true" />
                      Verified (simulated)
                    </>
                  ) : (
                    "Verify"
                  )}
                </Button>

                {verifyMutation.isError && (
                  <p role="alert" className="text-xs font-medium text-destructive">
                    Something went wrong while verifying. Please try again.
                  </p>
                )}
              </form>

              <Separator />

              <p className="text-center text-sm">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1.5 font-medium text-primary transition-colors hover:text-brand-700 hover:underline"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  Back to Login
                </Link>
              </p>
            </CardContent>
          </Card>

          <p className="mt-6 flex items-center justify-center gap-1.5 text-center text-xs leading-relaxed text-navy-300">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Simulated multi-factor authentication for educational use — no real
            codes are ever sent.
          </p>
        </div>
      </main>
    </div>
  );
}
