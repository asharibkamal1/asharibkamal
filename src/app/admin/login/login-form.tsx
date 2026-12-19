"use client";

import { useActionState } from "react";
import { CheckCircle2, Loader2, Mail } from "lucide-react";
import { requestLoginLink } from "@/modules/admin/auth-actions";
import { buttonClass, inputClass } from "@/modules/admin/ui";
import { initialFormState } from "@/shared/lib/forms";
import { BotGuard } from "@/shared/ui/bot-guard";

export function LoginForm() {
  const [state, action, pending] = useActionState(requestLoginLink, initialFormState);
  if (state.status === "success") {
    return (
      <p className="flex items-start gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm">
        <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-500" />
        {state.message}
      </p>
    );
  }
  return (
    <form action={action} className="relative space-y-4">
      <BotGuard />
      <div>
        <label htmlFor="email" className="mb-1.5 block text-sm font-medium">
          Email
        </label>
        <input id="email" name="email" type="email" autoComplete="email" required className={inputClass} />
      </div>
      {state.status === "error" && <p className="text-sm text-red-500">{state.message}</p>}
      <button type="submit" disabled={pending} className={`${buttonClass.primary} w-full`}>
        {pending ? <Loader2 className="size-4 animate-spin" /> : <Mail className="size-4" />}
        Email me a sign-in link
      </button>
    </form>
  );
}
