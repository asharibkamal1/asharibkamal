import { DAY, hit, peek } from "@/shared/lib/rate-limit";
import { alertOwner } from "./alerts";

// Daily spending caps. Every call to a paid/limited outside service takes one unit first;
// when a cap is reached the call is refused (hard stop) until midnight UTC, and you get an alert.
// Defaults keep total email under Resend's free 100/day. Override with DAILY_CAP_* in .env.

export const caps = {
  "contact-email": { label: "Contact form emails (Resend)", env: "DAILY_CAP_CONTACT_EMAILS", fallback: 60 },
  "login-email": { label: "Admin sign-in emails (Resend)", env: "DAILY_CAP_LOGIN_EMAILS", fallback: 20 },
  alert: { label: "Alert emails to you (Resend)", env: "DAILY_CAP_ALERT_EMAILS", fallback: 15 },
  kit: { label: "Newsletter signups sent to Kit", env: "DAILY_CAP_KIT_SIGNUPS", fallback: 150 },
} as const;

export type CapName = keyof typeof caps;

export const capLimit = (name: CapName) => Number(process.env[caps[name].env]) || caps[name].fallback;

export class CapReachedError extends Error {
  constructor(public cap: CapName) {
    super(`Daily cap reached: ${caps[cap].label}`);
  }
}

/** Takes one unit of today's budget for `name`, or throws CapReachedError (and alerts you once). */
export async function takeQuota(name: CapName) {
  const limit = capLimit(name);
  const { limited } = await hit(`cap:${name}`, DAY, limit);
  if (limited) {
    if (name !== "alert") {
      await alertOwner(`cap-${name}`, `Daily cap reached: ${caps[name].label}`, `The site stopped using this service for today after ${limit} uses (cap set by ${caps[name].env}). It resets at midnight UTC. If this is real traffic, raise the cap in /opt/asharibkamal/.env; if it's abuse, check the Inbox.`);
    }
    throw new CapReachedError(name);
  }
}

/** Today's usage of every cap, for the admin dashboard. */
export async function capUsage() {
  return Promise.all(
    (Object.keys(caps) as CapName[]).map(async (name) => ({
      name,
      label: caps[name].label,
      used: Math.min(await peek(`cap:${name}`, DAY), capLimit(name)),
      limit: capLimit(name),
    })),
  );
}
