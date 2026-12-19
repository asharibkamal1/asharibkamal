"use client";

import { useActionState } from "react";
import { KeyRound, Loader2, ShieldCheck } from "lucide-react";
import { finishSignIn, verifyTwoFactor, type TwoFactorState } from "./auth-actions";
import { RecoveryCodes } from "./recovery-codes";
import { buttonClass, inputClass } from "./ui";

const initial: TwoFactorState = { status: "idle", message: "" };

export function TwoFactorForm({ mode }: { mode: "enroll" | "verify" }) {
  const [state, action, pending] = useActionState(verifyTwoFactor, initial);

  if (state.status === "success" && state.recoveryCodes) {
    return (
      <div className="space-y-4">
        <p className="flex items-center gap-2 text-sm font-medium text-emerald-500">
          <ShieldCheck className="size-4" /> {state.message}
        </p>
        <RecoveryCodes codes={state.recoveryCodes} />
        <form action={finishSignIn}>
          <button type="submit" className={`${buttonClass.primary} w-full`}>
            I&apos;ve saved them — continue
          </button>
        </form>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-4">
      <input
        name="code"
        inputMode={mode === "enroll" ? "numeric" : "text"}
        autoComplete="one-time-code"
        autoFocus
        required
        maxLength={20}
        placeholder={mode === "enroll" ? "123456" : "123456 or recovery code"}
        aria-label="Authentication code"
        className={`${inputClass} text-center font-mono text-lg tracking-widest`}
      />
      {state.status === "error" && <p className="text-sm text-red-500">{state.message}</p>}
      <button type="submit" disabled={pending} className={`${buttonClass.primary} w-full`}>
        {pending ? <Loader2 className="size-4 animate-spin" /> : <KeyRound className="size-4" />}
        {mode === "enroll" ? "Turn on two-factor" : "Verify"}
      </button>
      {mode === "verify" && <p className="text-xs text-muted">Lost your phone? Enter one of your recovery codes instead.</p>}
    </form>
  );
}
