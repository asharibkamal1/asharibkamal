"use client";

import { useActionState } from "react";
import { AlertCircle, Loader2, Save } from "lucide-react";
import { initialFormState, type FormState } from "@/shared/lib/forms";
import { cn } from "@/shared/ui/primitives";
import type { FieldSpec } from "./fields";
import { buttonClass, inputClass } from "./ui";

type Props = {
  fields: FieldSpec[];
  /** Current values as form text (see toFormValue). */
  values: Record<string, string | boolean>;
  isNew: boolean;
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
};

export function ResourceForm({ fields, values, isNew, action }: Props) {
  const [state, formAction, pending] = useActionState(action, initialFormState);
  const echoed = state.values;
  const errors = state.fieldErrors ?? {};

  const valueOf = (f: FieldSpec) => {
    if (!echoed) return values[f.name];
    return f.type === "checkbox" ? echoed[f.name] === "on" : (echoed[f.name] ?? "");
  };

  return (
    <form action={formAction} className="space-y-6">
      {state.status === "error" && (
        <p role="alert" className="flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-500">
          <AlertCircle className="size-4 shrink-0" /> {state.message}
        </p>
      )}
      {/* Re-mounted after each failed save so fields show what was submitted. */}
      <div key={echoed?.__n ?? "initial"} className="grid gap-5 sm:grid-cols-2">
        {fields.map((f) => {
          const value = valueOf(f);
          const error = errors[f.name];
          const readOnly = f.idField && !isNew;
          const common = {
            id: f.name,
            name: f.name,
            required: f.required && !readOnly,
            "aria-invalid": Boolean(error),
            className: cn(inputClass, error && "border-red-500", readOnly && "opacity-60"),
          };
          return (
            <div key={f.name} className={cn(f.span === 2 || f.type === "markdown" ? "sm:col-span-2" : "", f.type === "checkbox" && "self-end")}>
              {f.type === "checkbox" ? (
                <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium">
                  <input type="checkbox" name={f.name} defaultChecked={Boolean(value)} className="size-4" />
                  {f.label}
                </label>
              ) : (
                <>
                  <label htmlFor={f.name} className="mb-1.5 block text-sm font-medium">
                    {f.label}
                    {f.required && <span className="text-red-500"> *</span>}
                  </label>
                  {f.type === "select" ? (
                    <select {...common} defaultValue={String(value)}>
                      <option value="" disabled>
                        Choose…
                      </option>
                      {f.options?.map((o) => (
                        <option key={o.value} value={o.value}>
                          {o.label}
                        </option>
                      ))}
                    </select>
                  ) : ["textarea", "markdown", "lines", "faqs"].includes(f.type) ? (
                    <textarea
                      {...common}
                      rows={f.rows ?? 3}
                      defaultValue={String(value)}
                      spellCheck={f.type !== "markdown"}
                      className={cn(common.className, "resize-y", f.type === "markdown" && "font-mono text-sm leading-relaxed")}
                    />
                  ) : (
                    <input
                      {...common}
                      readOnly={readOnly}
                      type={f.type === "number" || f.type === "answer" ? "number" : f.type === "date" ? "date" : f.type === "url" ? "text" : "text"}
                      inputMode={f.type === "url" ? "url" : undefined}
                      defaultValue={String(value)}
                    />
                  )}
                </>
              )}
              {error ? <p className="mt-1 text-xs text-red-500">{error}</p> : f.hint && <p className="mt-1 text-xs text-muted">{f.hint}</p>}
            </div>
          );
        })}
      </div>
      <div className="sticky bottom-0 -mx-1 flex items-center gap-3 border-t border-border bg-background/90 px-1 py-3 backdrop-blur">
        <button type="submit" disabled={pending} className={buttonClass.primary}>
          {pending ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
          {isNew ? "Create" : "Save changes"}
        </button>
        <span className="text-xs text-muted">Changes go live on the site as soon as you save.</span>
      </div>
    </form>
  );
}
