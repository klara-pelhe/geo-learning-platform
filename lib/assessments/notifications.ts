import "server-only";

import { database } from "./data";

export async function deliverNotification(id: string, owner: string) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.ASSESSMENT_EMAIL_FROM;
  if (!apiKey || !from) return false;

  const db = database();
  const { data, error } = await db.rpc("assessment_claim_mail", { p_id: id, p_owner: owner }).maybeSingle<{
    id: string; recipient: string; subject: string; body: string; claimed_at: string;
  }>();
  if (error || !data) return false;

  let sent = false;
  try {
    const result = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + apiKey,
        "Content-Type": "application/json",
        "Idempotency-Key": data.id,
      },
      body: JSON.stringify({ from, to: [data.recipient], subject: data.subject, text: data.body }),
      signal: AbortSignal.timeout(8000),
    });
    sent = result.ok;
  } catch {
    // The outbox preserves the message for retry after a delivery error.
  }
  const { error: updateError } = await db.from("assessment_mail")
    .update(sent ? { sent_at: new Date().toISOString() } : { claimed_at: null })
    .eq("id", id).eq("claimed_at", data.claimed_at);
  return sent && !updateError;
}
