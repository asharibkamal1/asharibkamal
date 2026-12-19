import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/shared/ui/primitives";

// Small form/UI kit for the admin panel (server-component friendly).

export const inputClass =
  "w-full rounded-lg border border-border bg-surface px-3 py-2 text-base outline-none transition-colors placeholder:text-muted focus:border-brand-2 sm:text-sm";

export const buttonClass = {
  primary:
    "inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-brand px-4 py-2 text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-60",
  outline:
    "inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-surface px-4 py-2 text-sm font-semibold transition hover:border-brand-2/60 hover:bg-surface-2 disabled:opacity-60",
  danger:
    "inline-flex items-center justify-center gap-2 rounded-lg border border-red-500/40 px-4 py-2 text-sm font-semibold text-red-500 transition hover:bg-red-500/10 disabled:opacity-60",
};

export function Field({
  label,
  name,
  hint,
  className,
  children,
}: {
  label: string;
  name: string;
  hint?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={className}>
      <label htmlFor={name} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      {children}
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
}

export function TextInput({ className, ...props }: ComponentProps<"input">) {
  return <input id={props.name} className={cn(inputClass, className)} {...props} />;
}

export function TextArea({ className, ...props }: ComponentProps<"textarea">) {
  return <textarea id={props.name} className={cn(inputClass, "resize-y font-mono text-sm", className)} {...props} />;
}

export function Checkbox({ label, ...props }: ComponentProps<"input"> & { label: string }) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2 text-sm">
      <input type="checkbox" className="size-4 accent-[var(--color-brand-2)]" {...props} />
      {label}
    </label>
  );
}

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Panel({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("rounded-xl border border-border bg-surface p-5", className)} {...props} />;
}

export function Pill({ children, tone = "muted" }: { children: ReactNode; tone?: "muted" | "green" | "amber" | "brand" }) {
  const tones = {
    muted: "border-border text-muted",
    green: "border-emerald-500/40 text-emerald-500",
    amber: "border-amber-500/40 text-amber-500",
    brand: "border-brand-2/40 text-brand-2",
  };
  return <span className={cn("inline-flex rounded-full border px-2 py-0.5 text-xs font-medium", tones[tone])}>{children}</span>;
}
