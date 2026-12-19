"use client";

import { useId, useState } from "react";
import { Info } from "lucide-react";

type Field = { key: keyof Inputs; label: string; hint: string; suffix?: string; step?: number; min?: number; max?: number };
type Inputs = { incomePkr: number; hoursPerWeek: number; platformFee: number; transferFee: number; taxRate: number; pkrPerUsd: number };

const fields: Field[] = [
  { key: "incomePkr", label: "Monthly take-home you want", hint: "What you want in your bank after fees and tax.", suffix: "PKR", step: 10000, min: 0 },
  { key: "hoursPerWeek", label: "Billable hours per week", hint: "Hours clients actually pay for — not admin, sales or learning.", suffix: "hrs", step: 1, min: 1, max: 80 },
  { key: "platformFee", label: "Platform fee", hint: "Your freelance platform's service fee. 0% for direct clients.", suffix: "%", step: 1, min: 0, max: 50 },
  { key: "transferFee", label: "Withdrawal / currency fees", hint: "Payoneer, bank or transfer-service costs.", suffix: "%", step: 0.5, min: 0, max: 20 },
  { key: "taxRate", label: "Tax you set aside", hint: "Check the current rules for your situation with a tax adviser.", suffix: "%", step: 0.5, min: 0, max: 60 },
  { key: "pkrPerUsd", label: "Exchange rate (PKR per 1 USD)", hint: "Enter today's rate — it changes daily.", suffix: "PKR", step: 1, min: 1 },
];

const WEEKS_PER_MONTH = 52 / 12;
const usd = (n: number) => (Number.isFinite(n) ? n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }) : "—");
const pkr = (n: number) => (Number.isFinite(n) ? `PKR ${Math.round(n).toLocaleString("en-US")}` : "—");

export function RateCalculator() {
  const id = useId();
  const [v, setV] = useState<Inputs>({ incomePkr: 300000, hoursPerWeek: 20, platformFee: 10, transferFee: 2, taxRate: 0, pkrPerUsd: 280 });

  const billableHours = v.hoursPerWeek * WEEKS_PER_MONTH;
  const keep = (1 - v.platformFee / 100) * (1 - v.transferFee / 100) * (1 - v.taxRate / 100);
  const grossPkr = keep > 0 ? v.incomePkr / keep : NaN;
  const grossUsd = grossPkr / v.pkrPerUsd;
  const hourlyUsd = grossUsd / billableHours;

  return (
    <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
      <div className="space-y-4 rounded-2xl border border-border bg-surface p-5 sm:p-6">
        {fields.map((f) => (
          <div key={f.key}>
            <label htmlFor={`${id}-${f.key}`} className="flex items-baseline justify-between gap-2 text-sm font-medium">
              {f.label}
              <span className="text-xs font-normal text-muted">{f.suffix}</span>
            </label>
            <input
              id={`${id}-${f.key}`}
              type="number"
              inputMode="decimal"
              step={f.step}
              min={f.min}
              max={f.max}
              value={Number.isFinite(v[f.key]) ? v[f.key] : ""}
              onChange={(e) => setV({ ...v, [f.key]: e.target.value === "" ? NaN : Number(e.target.value) })}
              className="mt-1.5 w-full rounded-xl border border-border bg-background px-4 py-2.5 text-base outline-none focus:border-brand-2 sm:text-sm"
            />
            <p className="mt-1 text-xs text-muted">{f.hint}</p>
          </div>
        ))}
      </div>

      <div className="lg:sticky lg:top-24 lg:self-start">
        <div className="bg-gradient-brand rounded-3xl p-6 text-white sm:p-8" aria-live="polite">
          <p className="text-sm font-semibold uppercase tracking-wider text-white/80">Charge at least</p>
          <p className="mt-1 text-5xl font-extrabold">
            {Number.isFinite(hourlyUsd) && hourlyUsd > 0 ? usd(hourlyUsd) : "—"}
            <span className="text-2xl font-bold text-white/80">/hour</span>
          </p>
          <dl className="mt-6 space-y-2 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-white/80">Billable hours per month</dt>
              <dd className="font-semibold">{Number.isFinite(billableHours) ? Math.round(billableHours) : "—"}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-white/80">You must invoice per month</dt>
              <dd className="font-semibold">{usd(grossUsd)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-white/80">…which is</dt>
              <dd className="font-semibold">{pkr(grossPkr)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-white/80">A 40-hour fixed-price project</dt>
              <dd className="font-semibold">{usd(hourlyUsd * 40)}</dd>
            </div>
          </dl>
        </div>
        <p className="mt-4 flex gap-2 text-xs leading-relaxed text-muted">
          <Info className="mt-0.5 size-4 shrink-0" />
          An estimate to help you price, not financial or tax advice. Add a buffer for unpaid weeks, slow months and
          time between projects — billable hours are usually well below the hours you actually work.
        </p>
      </div>
    </div>
  );
}
