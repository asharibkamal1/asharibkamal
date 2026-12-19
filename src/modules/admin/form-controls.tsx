"use client";

import { useFormStatus } from "react-dom";
import { Loader2 } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/shared/ui/primitives";
import { buttonClass } from "./ui";

/** Submit button that shows a spinner while its form's Server Action runs. */
export function SubmitButton({
  children,
  variant = "primary",
  confirm,
  name,
  value,
  small,
}: {
  children: ReactNode;
  variant?: keyof typeof buttonClass;
  /** Ask before submitting (for deletes). */
  confirm?: string;
  name?: string;
  value?: string;
  /** Compact size for row actions. */
  small?: boolean;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      name={name}
      value={value}
      disabled={pending}
      className={cn(buttonClass[variant], small && "px-3 py-1.5 text-xs")}
      onClick={(e) => {
        if (confirm && !window.confirm(confirm)) e.preventDefault();
      }}
    >
      {pending && <Loader2 className="size-4 animate-spin" />}
      {children}
    </button>
  );
}
