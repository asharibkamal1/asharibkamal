"use client";

import { useState } from "react";
import { Copy } from "lucide-react";
import { buttonClass } from "./ui";

/** Shows one-time recovery codes once, with a copy button. */
export function RecoveryCodes({ codes }: { codes: string[] }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-4">
      <p className="text-sm font-semibold">Save these recovery codes now</p>
      <p className="mt-1 text-xs text-muted">
        Each works once if you lose your phone. Store them in a password manager. They won&apos;t be shown again.
      </p>
      <ul className="mt-3 grid grid-cols-2 gap-1 font-mono text-sm">
        {codes.map((c) => (
          <li key={c} className="select-all">
            {c}
          </li>
        ))}
      </ul>
      <button
        type="button"
        className={`${buttonClass.outline} mt-3 px-3 py-1.5 text-xs`}
        onClick={() => navigator.clipboard.writeText(codes.join("\n")).then(() => setCopied(true))}
      >
        <Copy className="size-3.5" /> {copied ? "Copied" : "Copy all"}
      </button>
    </div>
  );
}
