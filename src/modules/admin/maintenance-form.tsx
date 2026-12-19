"use client";

import { useActionState } from "react";
import { Loader2, Save } from "lucide-react";
import type { Maintenance } from "@/modules/settings/repo";
import { initialFormState } from "@/shared/lib/forms";
import { saveMaintenance } from "./admin-actions";
import { buttonClass, inputClass } from "./ui";

const modes = [
  { value: "off", label: "Off", hint: "The site works normally." },
  { value: "readonly", label: "Read-only", hint: "Pages stay up; contact and newsletter forms are paused with a friendly note." },
  { value: "closed", label: "Closed", hint: "Visitors see a 'Back soon' page (HTTP 503). You can still use this admin." },
] as const;

export function MaintenanceForm({ value }: { value: Maintenance }) {
  const [state, action, pending] = useActionState(saveMaintenance, initialFormState);
  return (
    <form action={action} className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        {modes.map((m) => (
          <label key={m.value} className="flex cursor-pointer gap-3 rounded-lg border border-border p-3 has-[:checked]:border-brand-2 has-[:checked]:bg-brand-2/5">
            <input type="radio" name="mode" value={m.value} defaultChecked={value.mode === m.value} className="mt-1" />
            <span>
              <span className="block text-sm font-semibold">{m.label}</span>
              <span className="block text-xs text-muted">{m.hint}</span>
            </span>
          </label>
        ))}
      </div>
      <div>
        <label htmlFor="maintenance-message" className="mb-1.5 block text-sm font-medium">
          Message for visitors
        </label>
        <input id="maintenance-message" name="message" defaultValue={value.message} maxLength={300} className={inputClass} />
      </div>
      <div className="flex items-center gap-3">
        <button type="submit" disabled={pending} className={buttonClass.primary}>
          {pending ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />} Save
        </button>
        {state.status !== "idle" && (
          <span className={state.status === "error" ? "text-sm text-red-500" : "text-sm text-emerald-500"}>{state.message}</span>
        )}
      </div>
    </form>
  );
}
