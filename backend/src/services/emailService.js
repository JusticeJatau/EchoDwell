import crypto from "node:crypto";

const apiUrl = "https://delivrie.io/api/emails";

export async function sendEmail({ to, subject, html, text, idempotencyKey }) {
  const key = process.env.DELIVRIE_API_KEY;
  const from = process.env.DELIVRIE_FROM_EMAIL;
  if (!key || !from) throw new Error("Email delivery is not configured");

  const response = await fetch(apiUrl, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      "Idempotency-Key": idempotencyKey || crypto.randomUUID(),
    },
    body: JSON.stringify({ from, to: [to], subject, html, text }),
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload.message || `Email service returned ${response.status}`);
  }
  return payload;
}

export function emailButton(url, label) {
  return `<p><a href="${url}" style="display:inline-block;padding:12px 20px;background:#173b63;color:#fff;text-decoration:none;border-radius:6px">${label}</a></p>`;
}
