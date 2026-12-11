/**
 * Email templates the admin can edit (Admin → Settings → Email templates, work.md §37). Pure: no database, no sending.
 *
 * Each email has six pieces of text an admin may change (subject, heading, main text, text after the details box,
 * button label, small print). Placeholders such as {name} or {amount} are filled in with plain-text values; the layout
 * (emailTemplates.ts) escapes everything, so a template can never inject HTML. What stays fixed: the layout, the logo,
 * the details box, sign-in links and codes, the button's link, the signature and the footer.
 */

export type TemplateText = { subject: string; heading: string; body: string; after: string; button: string; note: string };
export const TEMPLATE_FIELDS = ["subject", "heading", "body", "after", "button", "note"] as const;
export type TemplateField = (typeof TEMPLATE_FIELDS)[number];

export const FIELD_LIMITS: Record<TemplateField, number> = { subject: 150, heading: 120, body: 3000, after: 1500, button: 40, note: 600 };
export const FIELD_LABELS: Record<TemplateField, string> = {
  subject: "Subject", heading: "Heading", body: "Main text", after: "Text after the details", button: "Button label", note: "Small print",
};

export type TemplateGroup = "signin" | "notifications" | "deposits" | "withdrawals" | "tiers" | "cards" | "test";
export const TEMPLATE_GROUPS: { id: TemplateGroup; label: string }[] = [
  { id: "signin", label: "Sign-in and security" },
  { id: "notifications", label: "Notifications" },
  { id: "deposits", label: "Deposits" },
  { id: "withdrawals", label: "Withdrawals" },
  { id: "tiers", label: "Tiers" },
  { id: "cards", label: "Payment cards" },
  { id: "test", label: "Test email" },
];

type Placeholders = Record<string, { label: string; sample: string }>;

/** On every email. */
const COMMON: Placeholders = {
  appName: { label: "The application's name (Settings → Branding)", sample: "GrantApp" },
  name: { label: "The person's name (empty when it isn't known)", sample: "Jane Cooper" },
  email: { label: "The address the email is sent to", sample: "jane@example.org" },
};

type Def = {
  id: string; group: TemplateGroup; label: string; when: string;
  /** What the fixed parts of this email contain (the editor shows them as fixed blocks). */
  button?: boolean; details?: boolean; code?: boolean;
  placeholders?: Placeholders;
  defaults: TemplateText;
};

const t = (subject: string, heading: string, body: string, opts: { after?: string; button?: string; note?: string } = {}): TemplateText =>
  ({ subject, heading, body, after: opts.after ?? "", button: opts.button ?? "", note: opts.note ?? "" });

const notYou = (what: string) => `If you didn't ${what}, reset your password from the sign-in page straight away and contact support.`;
const HELP = "Questions? Reply to your administrator or visit the Help Centre in {appName}. Never share your password with anyone, including our team.";

const MONEY: Placeholders = {
  amount: { label: "The amount", sample: "$250.00" },
  method: { label: "The payment method's name", sample: "Bank transfer" },
  reference: { label: "The request's reference", sample: "AB12CD34" },
  date: { label: "When it was requested", sample: "11 Dec 2026" },
  fee: { label: "The method's fee (empty without one)", sample: "$2.50" },
};
const WITHDRAWAL: Placeholders = { ...MONEY, balance: { label: "The balance it's paid from (grant balance / account balance)", sample: "grant balance" } };
const REASON = (label: string, sample: string): Placeholders => ({ reason: { label, sample } });
const TIER: Placeholders = { tier: { label: "The user's tier now", sample: "1" }, nextTier: { label: "The tier they asked for or can move to", sample: "2" } };
const CARD: Placeholders = {
  card: { label: "The card, e.g. Visa •• 4242", sample: "Visa •• 4242" },
  holderName: { label: "The name on the card", sample: "Jane Cooper" },
  expiry: { label: "The card's expiry date", sample: "08/29" },
  date: { label: "When it happened", sample: "11 Dec 2026" },
};

const DEFS: Def[] = [
  /* ---------- sign-in (Supabase's Send Email Hook) ---------- */
  { id: "signup", group: "signin", label: "Confirm sign-up", when: "Someone creates an account", button: true,
    defaults: t("Confirm your {appName} account", "Confirm your email", "Hi {name},\n\nThanks for creating a {appName} account. Confirm your email address to start applying for grants.",
      { button: "Confirm email", note: "The link works once. If you didn't create an account, ignore this email and nothing will happen." }) },
  { id: "recovery", group: "signin", label: "Reset password", when: "Someone asks to reset their password", button: true,
    defaults: t("Reset your {appName} password", "Reset your password", "Hi {name},\n\nWe received a request to reset your password. Choose a new one with the button below.",
      { button: "Choose a new password", note: "The link works once and expires after an hour. If you didn't ask for this, ignore this email: your password stays the same." }) },
  { id: "magiclink", group: "signin", label: "Sign-in link", when: "Someone asks for a sign-in link", button: true,
    defaults: t("Your {appName} sign-in link", "Sign in to {appName}", "Hi {name},\n\nUse the button below to sign in. No password needed.",
      { button: "Sign in", note: "The link works once. If you didn't ask to sign in, ignore this email." }) },
  { id: "invite", group: "signin", label: "Invitation", when: "Someone is invited to the application", button: true,
    defaults: t("You've been invited to {appName}", "You're invited", "Hi {name},\n\nYou've been invited to join {appName}. Accept the invitation to set up your account.",
      { button: "Accept invitation" }) },
  { id: "email_change_current", group: "signin", label: "Email change (current address)", when: "Someone changes their email: sent to the current address", button: true,
    placeholders: { newEmail: { label: "The new address", sample: "jane.new@example.org" } },
    defaults: t("Confirm your {appName} email change", "Confirm your email change",
      "Hi {name},\n\nWe received a request to change your account's email from {email} to {newEmail}. Confirm it from this address too.",
      { button: "Confirm the change", note: notYou("ask for this") }) },
  { id: "email_change_new", group: "signin", label: "Email change (new address)", when: "Someone changes their email: sent to the new address", button: true,
    defaults: t("Confirm your new {appName} email", "Confirm your new email address", "Hi {name},\n\nConfirm that {email} should become the email address for your {appName} account.",
      { button: "Confirm new email" }) },
  { id: "reauthentication", group: "signin", label: "Verification code", when: "Someone confirms a sensitive change with a code", code: true,
    defaults: t("Your {appName} verification code", "Confirm it's you", "Hi {name},\n\nEnter this code to confirm the change you're making:", { note: notYou("request this code") }) },
  { id: "email", group: "signin", label: "Sign-in code", when: "Someone signs in with a one-time code", code: true,
    defaults: t("Your {appName} sign-in code", "Your sign-in code", "Hi {name},\n\nEnter this code to sign in:", { note: "If you didn't try to sign in, ignore this email." }) },
  { id: "password_changed_notification", group: "signin", label: "Password changed", when: "A password was changed",
    defaults: t("Your {appName} password was changed", "Your password was changed", "Hi {name},\n\nThe password for your {appName} account was just changed.", { note: notYou("change it") }) },
  { id: "email_changed_notification", group: "signin", label: "Email changed", when: "An account's email was changed: sent to the old address",
    placeholders: { oldEmail: { label: "The old address", sample: "jane@example.org" }, newEmail: { label: "The new address", sample: "jane.new@example.org" } },
    defaults: t("Your {appName} email was changed", "Your email address was changed", "Hi {name},\n\nYour account's email address was changed from {oldEmail} to {newEmail}.", { note: notYou("make this change") }) },
  { id: "phone_changed_notification", group: "signin", label: "Phone number changed", when: "An account's phone number was changed",
    defaults: t("Your {appName} phone number was changed", "Your phone number was changed", "Hi {name},\n\nThe phone number on your {appName} account was changed.", { note: notYou("make this change") }) },
  { id: "identity_linked_notification", group: "signin", label: "Sign-in method added", when: "A sign-in method was linked to an account",
    defaults: t("A sign-in method was added to your {appName} account", "New sign-in method added", "Hi {name},\n\nA new sign-in method was linked to your {appName} account.", { note: notYou("add it") }) },
  { id: "identity_unlinked_notification", group: "signin", label: "Sign-in method removed", when: "A sign-in method was removed from an account",
    defaults: t("A sign-in method was removed from your {appName} account", "Sign-in method removed", "Hi {name},\n\nA sign-in method was removed from your {appName} account.", { note: notYou("remove it") }) },
  { id: "mfa_factor_enrolled_notification", group: "signin", label: "Two-factor added", when: "An authenticator app was added (not used by the app today)",
    defaults: t("Two-factor authentication was turned on", "Two-factor authentication added",
      "Hi {name},\n\nAn authenticator app was added to your {appName} account. You'll be asked for a code when you sign in.", { note: notYou("add it") }) },
  { id: "mfa_factor_unenrolled_notification", group: "signin", label: "Two-factor removed", when: "An authenticator app was removed (not used by the app today)",
    defaults: t("Two-factor authentication was removed", "Two-factor authentication removed", "Hi {name},\n\nAn authenticator app was removed from your {appName} account.", { note: notYou("remove it") }) },

  /* ---------- notifications ---------- */
  { id: "notification", group: "notifications", label: "Notification", when: "Any bell notification, for people with email notifications on", button: true,
    placeholders: { message: { label: "The notification's text", sample: "Your application for the Small Business Grant was approved." } },
    defaults: t("{appName}: {message}", "You have an update", "Hi {name},\n\n{message}",
      { button: "Open {appName}", note: "You get these emails because email notifications are on for your account. Turn them off any time in Settings → Account." }) },

  /* ---------- deposits ---------- */
  { id: "deposit_received", group: "deposits", label: "Deposit received", when: "A deposit request is placed", button: true, details: true, placeholders: MONEY,
    defaults: t("We received your deposit request ({amount})", "Deposit request received",
      "Hi {name},\n\nYour deposit request has been placed. Our finance team will review it, and the funds will be added to your account balance once it's approved.",
      { after: "We'll email you again as soon as it has been reviewed.", button: "View your deposits", note: HELP }) },
  { id: "deposit_approved", group: "deposits", label: "Deposit approved", when: "An admin approves a deposit", button: true, details: true,
    placeholders: { ...MONEY, ...REASON("The admin's note (empty without one)", "Thanks, received.") },
    defaults: t("Your deposit of {amount} was approved", "Deposit approved", "Hi {name},\n\nGood news: our finance team approved your deposit. The funds are now in your account balance.",
      { button: "View your deposits", note: HELP }) },
  { id: "deposit_declined", group: "deposits", label: "Deposit declined", when: "An admin declines a deposit", button: true, details: true,
    placeholders: { ...MONEY, ...REASON("Why it was declined", "The payment proof doesn't show the amount.") },
    defaults: t("Your deposit request of {amount} was declined", "Deposit declined", "Hi {name},\n\nOur finance team declined your deposit request. No money has moved.",
      { after: "You can submit a new request at any time.", button: "View your deposits", note: HELP }) },

  /* ---------- withdrawals ---------- */
  { id: "withdrawal_received", group: "withdrawals", label: "Withdrawal received", when: "A withdrawal request is placed", button: true, details: true, placeholders: WITHDRAWAL,
    defaults: t("We received your withdrawal request ({amount})", "Withdrawal request received",
      "Hi {name},\n\nYour withdrawal request has been placed. Our finance team will review it, and your funds will be released once it's approved. The amount is held from your available balance in the meantime.",
      { after: "We'll email you again as soon as it has been reviewed.", button: "View your withdrawals", note: HELP }) },
  { id: "withdrawal_approved", group: "withdrawals", label: "Withdrawal approved", when: "An admin approves a withdrawal", button: true, details: true,
    placeholders: { ...WITHDRAWAL, ...REASON("The admin's note (empty without one)", "Sent today.") },
    defaults: t("Your withdrawal of {amount} was approved", "Withdrawal approved", "Hi {name},\n\nGood news: our finance team approved your withdrawal. The funds have been released from your {balance}.",
      { button: "View your withdrawals", note: HELP }) },
  { id: "withdrawal_declined", group: "withdrawals", label: "Withdrawal declined", when: "An admin declines a withdrawal", button: true, details: true,
    placeholders: { ...WITHDRAWAL, ...REASON("Why it was declined", "The account number is incomplete.") },
    defaults: t("Your withdrawal request of {amount} was declined", "Withdrawal declined",
      "Hi {name},\n\nOur finance team declined your withdrawal request. No money has moved, and the held amount is available again.",
      { after: "You can submit a new request at any time.", button: "View your withdrawals", note: HELP }) },

  /* ---------- tiers ---------- */
  { id: "tier_upgrade_needed", group: "tiers", label: "Upgrade needed", when: "A tier limit stopped a withdrawal or top-up (at most once a day)", button: true, details: true,
    placeholders: { ...TIER, blocked: { label: "What was refused and why", sample: "a withdrawal of $800.00 (the Tier 1 limit is $500.00 per request)" } },
    defaults: t("Upgrade your account to Tier {nextTier}", "Upgrade your account",
      "Hi {name},\n\nWe couldn't complete {blocked}. That's above what Tier {tier} accounts can do.\n\nUpgrade to Tier {nextTier} to raise your limits: fill in the short verification form, and we'll review it. Your current limits stay in place until then.",
      { button: "Upgrade your account", note: HELP }) },
  { id: "tier_upgrade_approved", group: "tiers", label: "Upgrade approved", when: "An admin approves a tier upgrade", button: true, details: true,
    placeholders: { ...TIER, ...REASON("The admin's note (empty without one)", "Welcome aboard.") },
    defaults: t("Your account is now Tier {nextTier}", "Welcome to Tier {nextTier}",
      "Hi {name},\n\nGood news: we approved your upgrade. Your account is now Tier {nextTier}, and its limits and cards apply straight away.",
      { button: "See what's included", note: HELP }) },
  { id: "tier_upgrade_declined", group: "tiers", label: "Upgrade declined", when: "An admin declines a tier upgrade", button: true, details: true,
    placeholders: { ...TIER, ...REASON("Why it was declined", "The statement is older than 3 months.") },
    defaults: t("Your Tier {nextTier} upgrade wasn't approved", "Upgrade not approved",
      "Hi {name},\n\nWe reviewed your request to move to Tier {nextTier} and couldn't approve it this time. Your account stays on Tier {tier}.",
      { after: "You can fix what's mentioned and send the form again at any time.", button: "Send the form again", note: HELP }) },

  /* ---------- payment cards ---------- */
  { id: "card_added", group: "cards", label: "Card added", when: "A customer saves a card (it then waits for review)", button: true, details: true, placeholders: CARD,
    defaults: t("A card was added to your {appName} account", "Card added",
      "Hi {name},\n\nYour {card} was added to your {appName} account and is now under review. Our team checks each card before it can be used; we'll email you as soon as it's approved.",
      { button: "View your cards", note: "Didn't add this card? Remove it from Payment cards and contact support straight away. We'll never ask for your card number, CVV or password by email or phone." }) },
  { id: "card_approved", group: "cards", label: "Card approved", when: "An admin approves a saved card", button: true, details: true, placeholders: CARD,
    defaults: t("Your card was approved", "Card approved",
      "Hi {name},\n\nYour {card} was reviewed and approved. You can now use it to add funds and to withdraw. Each deposit and withdrawal is still reviewed by our finance team before money moves.",
      { button: "View your cards" }) },
  { id: "card_declined", group: "cards", label: "Card not approved", when: "An admin declines a saved card", button: true, details: true,
    placeholders: { ...CARD, ...REASON("Why it wasn't approved", "The name doesn't match your account.") },
    defaults: t("Your card wasn't approved", "Card not approved",
      "Hi {name},\n\nWe reviewed your {card} and couldn't approve it, so it can't be used for deposits or withdrawals.",
      { button: "View your cards", note: "You can remove this card and add it again once the problem is fixed, or contact support." }) },

  /* ---------- test ---------- */
  { id: "test", group: "test", label: "Test email", when: "Send test email in Settings → Email", details: true,
    placeholders: { sender: { label: "The sender in use", sample: "GrantApp <support@example.org>" }, requestedBy: { label: "The admin who sent it", sample: "admin@example.org" } },
    defaults: t("{appName}: test email", "Your email settings work",
      "This is a test email from Admin Settings → Email. If you can read it, {appName} can send email through Resend.",
      { note: "Check the sender name, the signature below and the footer: every email {appName} sends looks like this." }) },
];

export const TEMPLATE_IDS = DEFS.map((d) => d.id);
const BY_ID = new Map(DEFS.map((d) => [d.id, d]));

export type TemplateId = string;
export const isTemplateId = (v: unknown): v is TemplateId => typeof v === "string" && BY_ID.has(v);

export function templateDef(id: TemplateId) {
  const d = BY_ID.get(id);
  if (!d) throw new Error(`Unknown email template: ${id}`);
  const placeholders = { ...COMMON, ...(d.placeholders ?? {}) };
  return { ...d, button: !!d.button, details: !!d.details, code: !!d.code, placeholders };
}
export const templateDefs = () => DEFS.map((d) => templateDef(d.id));
export const defaultTemplate = (id: TemplateId): TemplateText => ({ ...templateDef(id).defaults });
/** Sample values for previews and test sends. */
export const sampleValues = (id: TemplateId): Record<string, string> =>
  Object.fromEntries(Object.entries(templateDef(id).placeholders).map(([k, v]) => [k, v.sample]));

const TOKEN = /\{([A-Za-z][A-Za-z0-9]*)\}/g;

/** Fills in the placeholders (one pass: a value is never read as a template). Unknown or empty ones become "". */
export function fill(text: string, values: Record<string, string | undefined>): string {
  return text.replace(TOKEN, (_m, key: string) => values[key] ?? "")
    // "Hi {name}," with no name → "Hi,"; a missing value leaves no double space behind.
    .replace(/[ \t]+([,.!?;:])/g, "$1").replace(/[ \t]{2,}/g, " ").replace(/[ \t]+$/gm, "");
}

/** Line endings normalised, trailing spaces and stray blank lines removed, control characters dropped. */
const tidy = (v: string) => v.replace(/\r\n?/g, "\n").replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, "").split("\n").map((l) => l.replace(/\s+$/, "")).join("\n")
  .replace(/\n{3,}/g, "\n\n").trim();

export class TemplateInputError extends Error {}

/** Checks an admin's template and returns it cleaned up, or throws TemplateInputError with a message for the admin. */
export function checkTemplate(id: TemplateId, input: Partial<Record<TemplateField, unknown>>): TemplateText {
  const d = templateDef(id);
  const out = {} as TemplateText;
  for (const f of TEMPLATE_FIELDS) {
    const raw = input[f];
    if (raw != null && typeof raw !== "string") throw new TemplateInputError(`${FIELD_LABELS[f]}: enter text.`);
    let v = tidy(raw ?? "");
    if (f === "subject" || f === "heading" || f === "button") v = v.replace(/\s*\n\s*/g, " ");
    if (v.length > FIELD_LIMITS[f]) throw new TemplateInputError(`${FIELD_LABELS[f]}: keep it to ${FIELD_LIMITS[f].toLocaleString("en-US")} characters.`);
    for (const m of v.matchAll(TOKEN)) {
      if (!(m[1]! in d.placeholders)) {
        throw new TemplateInputError(`${FIELD_LABELS[f]}: {${m[1]}} isn't available in this email. You can use ${Object.keys(d.placeholders).map((k) => `{${k}}`).join(", ")}.`);
      }
    }
    out[f] = v;
  }
  if (!out.subject) throw new TemplateInputError("Enter a subject.");
  if (!out.heading) throw new TemplateInputError("Enter a heading.");
  if (!out.body) throw new TemplateInputError("Enter the main text.");
  if (d.button && !out.button) throw new TemplateInputError("Enter the button's label.");
  if (!d.button) out.button = "";
  return out;
}

/** A saved template read back from the database: anything unusable falls back to the default. */
export function readSavedTemplate(id: TemplateId, raw: unknown): TemplateText | null {
  if (!raw || typeof raw !== "object") return null;
  try { return checkTemplate(id, raw as Partial<Record<TemplateField, unknown>>); } catch { return null; }
}
