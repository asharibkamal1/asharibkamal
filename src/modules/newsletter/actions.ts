"use server";

import { saveSubscriber } from "@/modules/inbox/repo";
import { alertOwner } from "@/modules/ops/alerts";
import { CapReachedError } from "@/modules/ops/caps";
import { logError } from "@/modules/ops/errors";
import { readMaintenance, readOnlyMessage } from "@/modules/settings/repo";
import { domainCanReceiveMail } from "@/shared/lib/email-domain";
import { field, type FormState, isProduction, isValidEmail, looksLikeBot } from "@/shared/lib/forms";
import { clientIp, DAY, hit, HOUR, MINUTE } from "@/shared/lib/rate-limit";
import { isKitConfigured, subscribeToKit } from "./kit";

const CHECK_INBOX = "Almost done — check your inbox to confirm your subscription.";

export async function subscribe(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = field(formData, "email", 254).toLowerCase();
  const firstName = field(formData, "firstName", 60);
  const source = field(formData, "source", 100) || "website";

  if ((await readMaintenance()).mode !== "off") return { status: "error", message: readOnlyMessage, values: { email } };

  if (!isValidEmail(email)) {
    return { status: "error", message: "Please enter a valid email address.", fieldErrors: { email: "Invalid email" }, values: { email } };
  }
  if (!(await domainCanReceiveMail(email))) {
    return {
      status: "error",
      message: "That email domain doesn't exist or can't receive email. Please check for a typo.",
      fieldErrors: { email: "Domain can't receive email" },
      values: { email },
    };
  }

  // Pretend success to bots so they don't retry.
  if (looksLikeBot(formData)) return { status: "success", message: CHECK_INBOX };

  const ip = await clientIp();
  const perIp = await Promise.all([hit(`newsletter:ip:${ip}`, HOUR, 10), hit(`newsletter:ip-day:${ip}`, DAY, 30)]);
  if (perIp.some((l) => l.limited)) {
    return { status: "error", message: "Too many signup attempts from your network. Please try again later.", values: { email } };
  }

  // Never trigger another confirmation email to the same address within 10 minutes (stops someone
  // using the form to spam a victim's inbox), and at most 3 a day.
  const perEmail = await Promise.all([hit(`newsletter:email:${email}`, 10 * MINUTE, 1), hit(`newsletter:email-day:${email}`, DAY, 3)]);
  if (perEmail[0].limited) return { status: "success", message: "We've just sent you a confirmation email — please check your inbox (and spam). You can request another in 10 minutes." };
  if (perEmail[1].limited) return { status: "success", message: "A confirmation email was already sent to this address today — please check your inbox (and spam)." };

  if (!isKitConfigured()) {
    if (isProduction) {
      await saveSubscriber({ email, source, kitOk: false });
      await alertOwner("kit-config", "Newsletter signups are not configured", "KIT_API_KEY or KIT_FORM_ID is missing. Signups are saved in the admin Inbox (Newsletter signups) — retry them there once fixed.");
      return { status: "success", message: "Thanks — your address is saved. Your confirmation email may take a little longer than usual." };
    }
    console.info(`[newsletter] (dev, Kit not configured) would subscribe ${email} from "${source}"`);
    await saveSubscriber({ email, source, kitOk: false });
    return { status: "success", message: "Dev mode: Kit isn't configured yet, so nothing was sent." };
  }

  try {
    await subscribeToKit({ email, firstName });
    await saveSubscriber({ email, source, kitOk: true });
    return { status: "success", message: CHECK_INBOX };
  } catch (error) {
    await saveSubscriber({ email, source, kitOk: false });
    if (!(error instanceof CapReachedError)) {
      await logError({ source: "newsletter:kit", error, ip });
      await alertOwner("kit-down", "Newsletter signups are failing", `Kit refused or didn't answer: ${(error as Error).message}\nThe addresses are saved in the admin Inbox → Newsletter signups. Use "Retry" there once Kit works again.`);
    }
    // The address is stored; tell the visitor honestly without asking them to retry.
    return { status: "success", message: "Thanks — your address is saved. Our newsletter service is slow right now, so your confirmation email may take a while to arrive." };
  }
}
