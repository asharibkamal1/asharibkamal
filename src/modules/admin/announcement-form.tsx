"use client";

import { useActionState } from "react";
import { Loader2, Save } from "lucide-react";
import type { Announcement } from "@/modules/settings/repo";
import { initialFormState } from "@/shared/lib/forms";
import { saveAnnouncement } from "./admin-actions";
import { buttonClass, inputClass } from "./ui";

export function AnnouncementForm({ value }: { value: Announcement }) {
  const [state, action, pending] = useActionState(saveAnnouncement, initialFormState);
  return (
    <form action={action} className="grid gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <label htmlFor="text" className="mb-1.5 block text-sm font-medium">
          Text
        </label>
        <input id="text" name="text" defaultValue={value.text} maxLength={200} className={inputClass} />
      </div>
      <div>
        <label htmlFor="href" className="mb-1.5 block text-sm font-medium">
          Link
        </label>
        <input id="href" name="href" defaultValue={value.href} placeholder="/free/dotnet-roadmap-2026" className={inputClass} />
      </div>
      <div>
        <label htmlFor="cta" className="mb-1.5 block text-sm font-medium">
          Button text
        </label>
        <input id="cta" name="cta" defaultValue={value.cta} maxLength={40} className={inputClass} />
      </div>
      <label className="inline-flex items-center gap-2 text-sm font-medium">
        <input type="checkbox" name="enabled" defaultChecked={value.enabled} className="size-4" /> Show the bar
      </label>
      <div className="flex items-center gap-3 sm:col-span-2">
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
