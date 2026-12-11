import { brandPalette } from "./brandColors";
import type { OutgoingEmail } from "./email";
import { defaultTemplate, fill, readSavedTemplate, sampleValues, TEMPLATE_IDS, templateDef, type TemplateId, type TemplateText } from "./emailTemplateCatalog";

/** Every value placed in an email's HTML goes through this (names and messages come from users). */
export const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

/**
 * Set from Admin Settings → Email (emailSettings.ts): a plain-text signature added to every email, and the address
 * people can write to for help. Both are escaped like everything else.
 */
/** `signatureHtml` / `signatureText`: the system mailbox's designed signature (Phase 14), used instead of the plain one. */
export type EmailBranding = { signature: string | null; supportEmail: string | null; signatureHtml?: string; signatureText?: string };
let branding: EmailBranding = { signature: null, supportEmail: null };
export function setEmailBranding(next: EmailBranding) { branding = next; }

/** Admin Settings → Branding: the application's name and colour in every email (lib/branding.ts pushes them in). */
let appBrand = { name: "GrantApp", ...brandPalette("#1E3A8A") };
export function setAppBrand(next: { name: string; color: string }) { appBrand = { name: next.name, ...brandPalette(next.color) }; }
export const appName = () => appBrand.name;
export const appBrandColor = () => appBrand.brand;

/**
 * The logo on top of every email (work.md §37): Settings → Branding's logo as a PNG served from the public
 * /api/branding/email-logo.png. Mail apps fetch it from APP_URL, so without APP_URL (or a logo) the header is the name.
 * Previews in the admin's browser load it from the same site instead.
 */
let logoPath: string | null = null;
let previewing = false;
export function setEmailLogo(path: string | null) { logoPath = path; }
const assetBase = () => process.env["APP_URL"]?.trim().replace(/\/+$/, "") || null;
function header() {
  const base = assetBase();
  if (logoPath && base) {
    const src = previewing ? logoPath : `${base}${logoPath}`;
    return `<tr><td style="padding:0 4px 20px"><img src="${escapeHtml(src)}" alt="${escapeHtml(appBrand.name)}" height="40" `
      + `style="display:block;height:40px;width:auto;max-width:240px;border:0;outline:none;text-decoration:none;font-size:22px;font-weight:700;color:${appBrand.ink}"></td></tr>`;
  }
  return `<tr><td style="padding:0 4px 20px;font-size:22px;font-weight:700;color:${appBrand.ink}">${escapeHtml(appBrand.name)}</td></tr>`;
}

/** Templates saved in Admin → Settings → Email templates (emailTemplateSettings.ts pushes them in); missing = the default. */
let saved: Partial<Record<TemplateId, TemplateText>> = {};
export function setSavedTemplates(next: Partial<Record<TemplateId, TemplateText>>) { saved = next; }
/** From `demo_settings.email_templates`; a saved template that no longer passes the checks falls back to the default. */
export function applySavedTemplates(raw: unknown) {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const next: Partial<Record<TemplateId, TemplateText>> = {};
  for (const id of TEMPLATE_IDS) { const t = readSavedTemplate(id, r[id]); if (t) next[id] = t; }
  saved = next;
}
let draft: { id: TemplateId; text: TemplateText } | null = null;
const templateText = (id: TemplateId): TemplateText => (draft?.id === id ? draft.text : saved[id] ?? defaultTemplate(id));

type Block = { kind: "p"; text: string } | { kind: "button"; label: string; href: string } | { kind: "code"; code: string } | { kind: "small"; text: string }
  | { kind: "rows"; rows: [string, string][] };

const lines = (text: string) => text.split("\n").map(escapeHtml).join("<br>");

/** One branded layout (table-based with inline styles, which is what email clients render reliably) plus plain text. */
function render(to: string, subject: string, heading: string, blocks: Block[]): OutgoingEmail {
  const html = blocks.map((b) => {
    switch (b.kind) {
      case "p": return `<p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#334155">${lines(b.text)}</p>`;
      case "small": return `<p style="margin:16px 0 0;font-size:13px;line-height:1.5;color:#64748B">${lines(b.text)}</p>`;
      case "code": return `<p style="margin:8px 0 20px;font-size:30px;font-weight:700;letter-spacing:6px;color:#0F172A;font-family:ui-monospace,Menlo,Consolas,monospace">${escapeHtml(b.code)}</p>`;
      case "rows": return `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:0 0 20px;border:1px solid #E5E7EB;border-radius:12px">`
        + b.rows.map(([k, v], i) => `<tr><td style="padding:10px 14px;font-size:14px;color:#64748B${i ? ";border-top:1px solid #E5E7EB" : ""}">${escapeHtml(k)}</td>`
          + `<td align="right" style="padding:10px 14px;font-size:14px;font-weight:600;color:#0F172A${i ? ";border-top:1px solid #E5E7EB" : ""}">${escapeHtml(v)}</td></tr>`).join("")
        + `</table>`;
      case "button": return `<table role="presentation" cellspacing="0" cellpadding="0" style="margin:8px 0 20px"><tr><td style="border-radius:999px;background:${appBrand.brand}">`
        + `<a href="${escapeHtml(b.href)}" style="display:inline-block;padding:12px 24px;font-size:15px;font-weight:600;color:${appBrand.fg};text-decoration:none;border-radius:999px">${escapeHtml(b.label)}</a></td></tr></table>`
        + `<p style="margin:0 0 16px;font-size:12px;line-height:1.5;color:#64748B">Button not working? Paste this link into your browser:<br><a href="${escapeHtml(b.href)}" style="color:${appBrand.ink};word-break:break-all">${escapeHtml(b.href)}</a></p>`;
    }
  }).join("");
  const sig = branding.signatureHtml ? branding.signatureHtml : branding.signature?.trim()
    ? `<p style="margin:24px 0 0;padding-top:16px;border-top:1px solid #E5E7EB;font-size:14px;line-height:1.6;color:#334155" data-signature>${branding.signature.trim().split("\n").map(escapeHtml).join("<br>")}</p>`
    : "";
  const support = branding.supportEmail
    ? ` Questions? Write to <a href="mailto:${escapeHtml(branding.supportEmail)}" style="color:${appBrand.ink}">${escapeHtml(branding.supportEmail)}</a>.`
    : "";
  const page = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(subject)}</title></head>`
    + `<body style="margin:0;padding:0;background:#F3F4F6;font-family:Inter,-apple-system,'Segoe UI',Roboto,Arial,sans-serif">`
    + `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#F3F4F6;padding:32px 16px"><tr><td align="center">`
    + `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:520px">`
    + header()
    + `<tr><td style="background:#FFFFFF;border:1px solid #E5E7EB;border-radius:16px;padding:28px">`
    + `<h1 style="margin:0 0 16px;font-size:22px;line-height:1.3;color:#0F172A">${escapeHtml(heading)}</h1>${html}${sig}</td></tr>`
    + `<tr><td style="padding:20px 4px 0;font-size:12px;line-height:1.5;color:#64748B">Sent by ${escapeHtml(appBrand.name)} to ${escapeHtml(to)}. If you didn't expect this email, you can ignore it.${support}</td></tr>`
    + `</table></td></tr></table></body></html>`;
  const text = [heading, "", ...blocks.map((b) => (b.kind === "button" ? `${b.label}: ${b.href}` : b.kind === "code" ? b.code : b.kind === "rows" ? b.rows.map(([k, v]) => `${k}: ${v}`).join("\n") : b.text)), "",
    ...(branding.signatureText ? [branding.signatureText, ""] : branding.signature?.trim() ? ["--", branding.signature.trim(), ""] : []),
    `Sent by ${appName()} to ${to}. If you didn't expect this email, you can ignore it.${branding.supportEmail ? ` Questions? Write to ${branding.supportEmail}.` : ""}`].join("\n");
  return { to, subject, html: page, text };
}


type Fixed = { rows?: [string, string][]; code?: string; href?: string };

const paragraphs = (text: string, kind: "p" | "small"): Block[] =>
  text.split(/\n{2,}/).map((x) => x.trim()).filter(Boolean).map((x) => ({ kind, text: x }));

/**
 * One email from its template: the admin's words (or the default) with the placeholders filled in, around the fixed
 * parts (code, details box, button link). Order: main text, code, details, text after, button, small print.
 */
function compose(id: TemplateId, to: string, values: Record<string, string | undefined>, fixed: Fixed, subjectValues: Record<string, string | undefined> = {}): OutgoingEmail {
  const tpl = templateText(id);
  const def = templateDef(id);
  const v = { appName: appName(), email: to, ...values };
  let subject = fill(tpl.subject, { ...v, ...subjectValues }).replace(/[\r\n]+/g, " ").trim();
  if (subject.length > 150) subject = `${subject.slice(0, 149)}…`;
  const blocks: Block[] = [...paragraphs(fill(tpl.body, v), "p")];
  if (def.code) blocks.push({ kind: "code", code: fixed.code ?? "" });
  if (fixed.rows?.length) blocks.push({ kind: "rows", rows: fixed.rows });
  blocks.push(...paragraphs(fill(tpl.after, v), "p"));
  if (def.button && fixed.href) blocks.push({ kind: "button", label: fill(tpl.button, v) || "Open", href: fixed.href });
  blocks.push(...paragraphs(fill(tpl.note, v), "small"));
  return render(to, subject || appName(), fill(tpl.heading, v) || appName(), blocks);
}

export type AuthEmailKind =
  | "signup" | "recovery" | "magiclink" | "invite" | "email_change_current" | "email_change_new" | "reauthentication" | "email"
  | "password_changed_notification" | "email_changed_notification" | "phone_changed_notification" | "identity_linked_notification"
  | "identity_unlinked_notification" | "mfa_factor_enrolled_notification" | "mfa_factor_unenrolled_notification";

/** The email for one Supabase Auth event. `link` is the verification URL, `code` the 6-digit code where one applies. */
export function authEmail(kind: AuthEmailKind, to: string, opts: { name?: string; link?: string; code?: string; newEmail?: string; oldEmail?: string }): OutgoingEmail {
  return compose(kind, to, { name: opts.name, newEmail: opts.newEmail ?? "a new address", oldEmail: opts.oldEmail ?? "your old address" },
    { href: opts.link, code: opts.code });
}

/** An in-app notification sent as email too. `url` opens the related page. */
export function notificationEmail(to: string, name: string, message: string, url: string): OutgoingEmail {
  return compose("notification", to, { name, message }, { href: url }, { message: message.length > 90 ? `${message.slice(0, 87)}…` : message });
}

/** Dedicated emails for deposit and withdrawal requests; the outbox picks one by `demo_notifications.email_kind`. */
export type MoneyEmailKind = "request_received" | "request_approved" | "request_declined";
export type MoneyEmailData = {
  request: "Deposit" | "Withdrawal"; amountCents: number; reference: string; date: string;
  /** Decline reason, or the optional note an administrator added when approving. */
  reason?: string;
  /** Payment method name (Phase 10) and, for withdrawals, the balance it's paid from. */
  method?: string; source?: "grant" | "deposit";
  /** The method's fee (9.3): deposits lose it from the amount; withdrawals pay it from the account balance. */
  feeCents?: number;
};
export const isMoneyEmailKind = (k: unknown): k is MoneyEmailKind => k === "request_received" || k === "request_approved" || k === "request_declined";

const usd = (cents: number) => `$${(cents / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export function moneyEmail(kind: MoneyEmailKind, to: string, name: string, d: MoneyEmailData, url: string): OutgoingEmail {
  const withdrawal = d.request === "Withdrawal";
  const balance = d.source === "deposit" ? "account balance" : "grant balance";
  const rows: [string, string][] = [["Amount", usd(d.amountCents)], ...(d.method ? [["Method", d.method] as [string, string]] : []),
    ...(withdrawal && d.source ? [["Paid from", `Your ${balance}`] as [string, string]] : []),
    ...(d.feeCents ? [["Fee", withdrawal ? `${usd(d.feeCents)}, from your account balance` : usd(d.feeCents)] as [string, string],
      [withdrawal ? "Total" : "You receive", usd(withdrawal ? d.amountCents + d.feeCents : d.amountCents - d.feeCents)] as [string, string]] : []),
    ["Reference", d.reference], ["Requested", d.date]];
  const status: [string, string][] = kind === "request_received" ? [["Status", "Under review"]]
    : kind === "request_approved" ? [["Status", "Approved"], ...(d.reason ? [["Note", d.reason] as [string, string]] : [])]
    : [["Status", "Declined"], ["Reason", d.reason || "Not given"]];
  const id = `${withdrawal ? "withdrawal" : "deposit"}_${kind.replace("request_", "")}`;
  return compose(id, to, {
    name, amount: usd(d.amountCents), method: d.method, reference: d.reference, date: d.date,
    fee: d.feeCents ? usd(d.feeCents) : "", balance, reason: d.reason,
  }, { rows: [...rows, ...status], href: url });
}

/** Step 9.4: tier emails. `tier_upgrade_needed` goes out (at most once a day) when a tier limit stops a withdrawal or top-up. */
export type TierEmailKind = "tier_upgrade_needed" | "tier_upgrade_approved" | "tier_upgrade_declined";
export type TierEmailData = {
  tier: number; nextTier: number;
  /** upgrade_needed: what was refused and why, e.g. "a withdrawal of $800.00: Tier 1 allows up to $500.00 per request". */
  blocked?: string;
  /** declined: the administrator's reason. */
  reason?: string;
};
export const isTierEmailKind = (k: unknown): k is TierEmailKind => k === "tier_upgrade_needed" || k === "tier_upgrade_approved" || k === "tier_upgrade_declined";

export function tierEmail(kind: TierEmailKind, to: string, name: string, d: TierEmailData, url: string): OutgoingEmail {
  const rows: [string, string][] = kind === "tier_upgrade_needed" ? [["Your tier", `Tier ${d.tier}`], ["Upgrade to", `Tier ${d.nextTier}`]]
    : kind === "tier_upgrade_approved" ? (d.reason ? [["Note", d.reason]] : [])
    : [["Reason", d.reason || "Not given"]];
  return compose(kind, to, { name, tier: String(d.tier), nextTier: String(d.nextTier), blocked: d.blocked ?? "your request", reason: d.reason }, { rows, href: url });
}

/**
 * Card payments (Phase 13): sent when a customer saves a card (it then waits for an administrator's review), and when an
 * administrator approves or declines it. These are security notices, so they go out even when the customer turned
 * email notifications off (only an administrator's email override stops them).
 */
export type CardEmailKind = "card_added" | "card_approved" | "card_declined";
export type CardEmailData = { card: string; holderName: string; expiry: string; date: string; reason?: string };
export const isCardEmailKind = (k: unknown): k is CardEmailKind => k === "card_added" || k === "card_approved" || k === "card_declined";

export function cardEmail(kind: CardEmailKind, to: string, name: string, d: CardEmailData, url: string): OutgoingEmail {
  const rows: [string, string][] = [["Card", d.card], ["Name on card", d.holderName], ["Expires", d.expiry],
    kind === "card_approved" ? ["Approved", d.date] : kind === "card_declined" ? ["Reason", d.reason ?? "Contact support for details."] : ["Added", d.date]];
  return compose(kind, to, { name, card: d.card, holderName: d.holderName, expiry: d.expiry, date: d.date, reason: d.reason ?? "Contact support for details." }, { rows, href: url });
}

/** The "Send test email" button in Admin Settings → Email. */
export function testEmail(to: string, from: string, sentBy: string): OutgoingEmail {
  return compose("test", to, { sender: from, requestedBy: sentBy }, { rows: [["Sender", from], ["Requested by", sentBy], ["Sent", new Date().toUTCString()]] });
}

/**
 * One email of a kind with sample values (Settings → Email templates: preview and test sends), built by the same
 * function the real email uses. `text` is the admin's unsaved draft (omitted: what's saved). `preview`: the logo
 * is loaded from this site, for the admin's browser.
 */
export function sampleEmail(id: TemplateId, to: string, opts: { text?: TemplateText; preview?: boolean } = {}): OutgoingEmail {
  const s = sampleValues(id);
  const url = `${assetBase() ?? ""}/`;
  const before = { draft, previewing };
  draft = opts.text ? { id, text: opts.text } : null;
  previewing = !!opts.preview;
  try {
    const money = (request: "Deposit" | "Withdrawal", kind: MoneyEmailKind) => moneyEmail(kind, to, s["name"]!, {
      request, amountCents: 25_000, reference: s["reference"]!, date: s["date"]!, method: s["method"], source: "grant", feeCents: 250,
      reason: kind === "request_received" ? undefined : s["reason"],
    }, url);
    switch (id) {
      case "notification": return notificationEmail(to, s["name"]!, s["message"]!, url);
      case "deposit_received": return money("Deposit", "request_received");
      case "deposit_approved": return money("Deposit", "request_approved");
      case "deposit_declined": return money("Deposit", "request_declined");
      case "withdrawal_received": return money("Withdrawal", "request_received");
      case "withdrawal_approved": return money("Withdrawal", "request_approved");
      case "withdrawal_declined": return money("Withdrawal", "request_declined");
      case "tier_upgrade_needed": case "tier_upgrade_approved": case "tier_upgrade_declined":
        return tierEmail(id, to, s["name"]!, { tier: 1, nextTier: 2, blocked: s["blocked"], reason: s["reason"] }, url);
      case "card_added": case "card_approved": case "card_declined":
        return cardEmail(id, to, s["name"]!, { card: s["card"]!, holderName: s["holderName"]!, expiry: s["expiry"]!, date: s["date"]!, reason: s["reason"] }, url);
      case "test": return testEmail(to, s["sender"]!, s["requestedBy"]!);
      default: return authEmail(id as AuthEmailKind, to, {
        name: s["name"], link: `${url}auth/confirm?token_hash=sample&type=${id}`, code: "123456", newEmail: s["newEmail"], oldEmail: s["oldEmail"],
      });
    }
  } finally { draft = before.draft; previewing = before.previewing; }
}
