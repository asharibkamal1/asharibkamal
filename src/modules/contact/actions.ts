"use server";

import { markContactEmailSent, saveContactMessage } from "@/modules/inbox/repo";
import { alertOwner } from "@/modules/ops/alerts";
import { CapReachedError } from "@/modules/ops/caps";
import { logError } from "@/modules/ops/errors";
import { readMaintenance, readOnlyMessage } from "@/modules/settings/repo";
import { domainCanReceiveMail } from "@/shared/lib/email-domain";
import { field, type FormState, isProduction, isValidEmail, looksLikeBot } from "@/shared/lib/forms";
import { clientIp, DAY, hit, HOUR } from "@/shared/lib/rate-limit";
import { budgets, projectTypes } from "./options";
import { isResendConfigured, sendEmail } from "./resend";

const OWNER_FALLBACK = "You can also reach me on LinkedIn (linkedin.com/in/asharibkamal).";

export async function sendContactMessage(_prev: FormState, formData: FormData): Promise<FormState> {
  // Newlines removed so the name is safe to use in the email subject line.
  const name = field(formData, "name", 100).replace(/[\r\n]+/g, " ");
  const email = field(formData, "email", 254).toLowerCase();
  const projectType = field(formData, "projectType", 100);
  const budget = field(formData, "budget", 100);
  const message = field(formData, "message", 5000);
  const values = { name, email, projectType, budget, message };

  if ((await readMaintenance()).mode !== "off") return { status: "error", message: readOnlyMessage, values };

  const fieldErrors: Record<string, string> = {};
  if (name.length < 2) fieldErrors.name = "Please enter your name.";
  if (!isValidEmail(email)) fieldErrors.email = "Please enter a valid email address.";
  if (!(projectTypes as readonly string[]).includes(projectType)) fieldErrors.projectType = "Please choose a project type.";
  if (budget && !(budgets as readonly string[]).includes(budget)) fieldErrors.budget = "Please choose a budget range.";
  if (message.length < 20) fieldErrors.message = "Please tell me a bit more (at least 20 characters).";
  if (!fieldErrors.email && !(await domainCanReceiveMail(email))) {
    fieldErrors.email = "That email domain doesn't exist or can't receive email. Please check for a typo.";
  }
  if (Object.keys(fieldErrors).length > 0) {
    return { status: "error", message: "Please fix the highlighted fields.", fieldErrors, values };
  }

  const ok: FormState = { status: "success", message: "Thanks! Your message is on its way — I'll get back to you by email." };
  if (looksLikeBot(formData)) return ok;

  // Per IP and per sender address ("user"), stored in the database so limits survive restarts.
  const ip = await clientIp();
  const limits = await Promise.all([
    hit(`contact:ip:${ip}`, HOUR, 5),
    hit(`contact:ip-day:${ip}`, DAY, 20),
    hit(`contact:email:${email}`, HOUR, 3),
    hit(`contact:email-day:${email}`, DAY, 6),
  ]);
  if (limits.some((l) => l.limited)) {
    return { status: "error", message: "You've sent several messages recently. Please try again later — I'll reply to the ones you've sent.", values };
  }

  const text = [`Name: ${name}`, `Email: ${email}`, `Project type: ${projectType}`, `Budget: ${budget || "Not specified"}`, "", message].join("\n");

  // Save first: the message survives even if email delivery fails (it shows in the admin Inbox).
  const savedId = await saveContactMessage({ name, email, projectType, budget, message });

  if (!isResendConfigured()) {
    if (isProduction) {
      await alertOwner("resend-config", "Contact form email is not configured", "RESEND_API_KEY or CONTACT_TO_EMAIL is missing on the server. Messages are still saved in the admin Inbox.");
      if (savedId) return ok;
      return { status: "error", message: `The form is temporarily unavailable. ${OWNER_FALLBACK}`, values };
    }
    console.info(`[contact] (dev, Resend not configured) would send:\n${text}`);
    return { status: "success", message: "Dev mode: Resend isn't configured yet, so the message was only logged." };
  }

  try {
    await sendEmail({ subject: `New enquiry: ${projectType} — ${name}`, text, replyTo: email, cap: "contact-email" });
    if (savedId) await markContactEmailSent(savedId);
    return ok;
  } catch (error) {
    if (!(error instanceof CapReachedError)) {
      await logError({ source: "contact:resend", error, ip });
      await alertOwner("resend-down", "Contact form emails are failing", `Resend refused or didn't answer: ${(error as Error).message}\nMessages are still saved in the admin Inbox — check it.`);
    }
    // The message is safely stored; the visitor doesn't need to do anything else.
    if (savedId) return ok;
    return { status: "error", message: `Sorry, the form couldn't send your message right now. Please try again in a few minutes. ${OWNER_FALLBACK}`, values };
  }
}
