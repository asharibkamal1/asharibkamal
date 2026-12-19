// Field definitions for admin forms, plus conversion between database values and form text.
// Plain data only, so the specs can be passed to the client form component.

export type FieldType =
  | "text"
  | "slug"
  | "url"
  | "textarea"
  | "markdown"
  | "number"
  | "answer"
  | "checkbox"
  | "date"
  | "select"
  | "list"
  | "lines"
  | "faqs";

export type FieldSpec = {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  hint?: string;
  rows?: number;
  /** 2 = full width in the two-column form. */
  span?: 1 | 2;
  options?: { value: string; label: string }[];
  /** Fill a select's options from another resource's rows (resolved on the server). */
  optionsFrom?: string;
  /** "today" for dates. */
  defaultValue?: string | number | boolean;
  /** The primary key of a text-id resource: typed on create, read-only afterwards. */
  idField?: boolean;
};

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const splitLines = (s: string) => s.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);

/** Database value → the text shown in the form. */
export function toFormValue(field: FieldSpec, value: unknown): string | boolean {
  if (field.type === "checkbox") return Boolean(value ?? field.defaultValue);
  if (value === null || value === undefined) {
    if (field.defaultValue === "today") return new Date().toISOString().slice(0, 10);
    return field.defaultValue === undefined ? "" : String(field.defaultValue);
  }
  switch (field.type) {
    case "list":
      return (value as string[]).join(", ");
    case "lines":
      return (value as string[]).join("\n");
    case "faqs":
      return (value as { q: string; a: string }[]).map((f) => `${f.q} :: ${f.a}`).join("\n");
    case "answer":
      return String(Number(value) + 1);
    default:
      return String(value);
  }
}

type Parsed = { values: Record<string, unknown>; errors: Record<string, string> };

/** Form data → database values, with validation. */
export function parseFields(fields: FieldSpec[], formData: FormData, { isNew }: { isNew: boolean }): Parsed {
  const values: Record<string, unknown> = {};
  const errors: Record<string, string> = {};

  for (const f of fields) {
    if (f.idField && !isNew) continue;
    if (f.type === "checkbox") {
      values[f.name] = formData.get(f.name) === "on";
      continue;
    }
    const raw = String(formData.get(f.name) ?? "").trim();
    const limit = f.type === "markdown" ? 200_000 : 5_000;
    if (raw.length > limit) {
      errors[f.name] = `Too long (max ${limit.toLocaleString()} characters).`;
      continue;
    }
    if (!raw) {
      if (f.required) errors[f.name] = "Required.";
      values[f.name] = ["list", "lines", "faqs"].includes(f.type) ? [] : f.type === "number" ? 0 : null;
      continue;
    }
    switch (f.type) {
      case "slug":
        if (!SLUG_RE.test(raw)) errors[f.name] = "Use lowercase letters, numbers and single dashes only.";
        values[f.name] = raw;
        break;
      case "url":
        if (!/^(https?:\/\/|\/)/.test(raw)) errors[f.name] = "Must start with https:// (or / for a page on this site).";
        values[f.name] = raw;
        break;
      case "number": {
        const n = Number(raw);
        if (!Number.isInteger(n)) errors[f.name] = "Whole number only.";
        values[f.name] = n;
        break;
      }
      case "answer": {
        const n = Number(raw);
        if (!Number.isInteger(n) || n < 1) errors[f.name] = "Enter the option number (1, 2, 3…).";
        values[f.name] = n - 1;
        break;
      }
      case "date":
        if (!DATE_RE.test(raw)) errors[f.name] = "Use YYYY-MM-DD.";
        values[f.name] = raw;
        break;
      case "select":
        if (f.options && !f.options.some((o) => o.value === raw)) errors[f.name] = "Pick one of the options.";
        values[f.name] = raw;
        break;
      case "list":
        values[f.name] = raw.split(",").map((t) => t.trim()).filter(Boolean);
        break;
      case "lines":
        values[f.name] = splitLines(raw);
        break;
      case "faqs": {
        const faqs = splitLines(raw).map((line) => {
          const [q, ...rest] = line.split("::");
          return { q: q.trim(), a: rest.join("::").trim() };
        });
        if (faqs.some((f) => !f.q || !f.a)) errors[f.name] = "Each line needs a question and an answer separated by ::";
        values[f.name] = faqs;
        break;
      }
      default:
        values[f.name] = raw;
    }
  }

  // Quiz: the answer must point at one of the options.
  if (Array.isArray(values.options) && typeof values.answer === "number") {
    const count = (values.options as string[]).length;
    if (count < 2 || count > 6) errors.options = "Give 2 to 6 options.";
    else if (values.answer >= count) errors.answer = `There are only ${count} options.`;
  }
  return { values, errors };
}
