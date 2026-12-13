export interface ContactPayload {
  name: string;
  email: string;
  scope: string;
  message: string;
  /** Honeypot: real users never fill this. */
  company_url?: string;
}

export type ContactErrors = Partial<Record<keyof ContactPayload, string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const MESSAGE_MIN = 20;
export const MESSAGE_MAX = 1200;

export function validateContact(v: ContactPayload): ContactErrors {
  const e: ContactErrors = {};
  const name = v.name.trim();
  if (!name) e.name = "Name required.";
  else if (name.length < 2) e.name = "Name looks too short.";

  if (!v.email.trim()) e.email = "Email required.";
  else if (!EMAIL_RE.test(v.email.trim())) e.email = "Email format not recognised.";

  if (!v.scope) e.scope = "Select a project scope.";

  const msg = v.message.trim();
  if (!msg) e.message = "Message required.";
  else if (msg.length < MESSAGE_MIN) e.message = `Add a bit more detail (min ${MESSAGE_MIN} characters).`;
  else if (msg.length > MESSAGE_MAX) e.message = `Keep it under ${MESSAGE_MAX} characters.`;

  return e;
}

export interface SubmitResult {
  ok: boolean;
  ticket?: string;
  error?: string;
}

/**
 * SIMULATED submission for the test build. Replace the body with a real call
 * (e.g. fetch("/api/contact", { method: "POST", body: JSON.stringify(payload) })).
 *
 * Test hooks:
 *   - an email starting with "fail@" simulates a network error
 *   - a filled honeypot is silently "accepted" and dropped
 */
export async function submitContact(
  payload: ContactPayload,
  onStep?: (line: string) => void,
): Promise<SubmitResult> {
  const steps = [
    "Encrypting payload (AES-256)…",
    "Routing via node CASA-01…",
    "Handshake with opendigital.ma relay…",
  ];
  for (const s of steps) {
    onStep?.(s);
    await wait(550 + Math.random() * 350);
  }

  if (payload.company_url) return { ok: true, ticket: "OD-0000" };
  if (payload.email.trim().toLowerCase().startsWith("fail@")) {
    return { ok: false, error: "Relay timeout (simulated). Please retry." };
  }

  const ticket = `OD-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
  if (import.meta.env.DEV) console.info("[contact:simulated]", { ticket, ...payload });
  return { ok: true, ticket };
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
