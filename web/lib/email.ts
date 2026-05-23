// Server-only email helper. Imports Resend lazily so the bundle doesn't pull
// it into the client.
import { Resend } from "resend";

let client: Resend | null = null;

export function getResend(): Resend | null {
  if (client) return client;
  const key = process.env.RESEND_API_KEY;
  if (!key) return null;
  client = new Resend(key);
  return client;
}

export const EMAIL_FROM = process.env.EMAIL_FROM || "Pressroom Co. <onboarding@resend.dev>";

export async function sendEmail(opts: {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
  replyTo?: string;
}) {
  const resend = getResend();
  if (!resend) {
    console.warn("[email] RESEND_API_KEY missing; skipping send:", opts.subject);
    return { skipped: true };
  }
  const { data, error } = await resend.emails.send({
    from: EMAIL_FROM,
    to: opts.to,
    subject: opts.subject,
    html: opts.html,
    text: opts.text,
    replyTo: opts.replyTo,
  });
  if (error) {
    console.error("[email] send failed", error);
    return { skipped: false, error };
  }
  return { skipped: false, id: data?.id };
}
