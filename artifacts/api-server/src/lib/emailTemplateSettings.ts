/**
 * Admin → Settings → Email templates (work.md §37): read, save, reset, preview and test-send the editable email texts.
 * Saved in `demo_settings.email_templates`; every process re-reads them each minute with the email settings
 * (emailSettings.ts → applySavedTemplates). Audited without the text itself.
 */
import { eq } from "drizzle-orm";
import { db, demoAuditTable, demoSettingsTable } from "@workspace/db";
import { EmailError, emailRuntime, sendEmail } from "./email";
import {
  checkTemplate, FIELD_LIMITS, isTemplateId, TEMPLATE_GROUPS, templateDef, templateDefs, TemplateInputError, type TemplateField, type TemplateText,
} from "./emailTemplateCatalog";
import { applySavedTemplates, sampleEmail } from "./emailTemplates";
import { DemoInputError } from "./demoWorkspace";
import { publicBranding } from "./branding";
import { scrub } from "./monitoring";

const PLATFORM = "platform";
type SavedEntry = TemplateText & { updatedAt: string; updatedBy: string };
const asObject = (v: unknown) => (v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {});

function requireId(id: string) {
  if (!isTemplateId(id)) throw new DemoInputError("Unknown email template.");
  return id;
}
function checked(id: string, input: Partial<Record<TemplateField, unknown>>) {
  try { return checkTemplate(id, input); } catch (err) {
    if (err instanceof TemplateInputError) throw new DemoInputError(err.message);
    throw err;
  }
}

async function readSaved(): Promise<Record<string, SavedEntry>> {
  const [row] = await db.select({ t: demoSettingsTable.emailTemplates }).from(demoSettingsTable).where(eq(demoSettingsTable.id, PLATFORM));
  return asObject(row?.t) as Record<string, SavedEntry>;
}

function entry(id: string, saved: SavedEntry | undefined) {
  const d = templateDef(id);
  const ok = saved ? (() => { try { return checkTemplate(id, saved); } catch { return null; } })() : null;
  return {
    id, group: d.group, label: d.label, when: d.when, hasButton: d.button, hasDetails: d.details, hasCode: d.code,
    placeholders: Object.entries(d.placeholders).map(([key, p]) => ({ key, label: p.label })),
    defaults: d.defaults, saved: ok, updatedAt: ok ? saved!.updatedAt ?? null : null, updatedBy: ok ? saved!.updatedBy ?? null : null,
  };
}

export async function emailTemplatesView() {
  const saved = await readSaved();
  const b = await publicBranding();
  const appUrl = Boolean(process.env["APP_URL"]?.trim());
  return {
    groups: TEMPLATE_GROUPS, limits: FIELD_LIMITS,
    logo: b.logoUrl && appUrl
      ? { shown: true, message: "Your logo from Settings → Branding is on top of every email." }
      : { shown: false, message: b.logoUrl ? "Your logo goes on top of every email once the server's APP_URL is set; until then emails show the name." : "Add a logo in Settings → Branding to put it on top of every email; until then emails show the application's name." },
    templates: templateDefs().map((d) => entry(d.id, saved[d.id])),
  };
}

async function change(id: string, actor: string, next: SavedEntry | null) {
  const label = templateDef(id).label;
  await db.transaction(async (tx) => {
    const [row] = await tx.select({ t: demoSettingsTable.emailTemplates }).from(demoSettingsTable).where(eq(demoSettingsTable.id, PLATFORM)).for("update");
    const all = { ...asObject(row?.t) };
    if (next) all[id] = next; else delete all[id];
    await tx.update(demoSettingsTable).set({ emailTemplates: all }).where(eq(demoSettingsTable.id, PLATFORM));
    await tx.insert(demoAuditTable).values({ actor, action: next ? `Email template edited: ${label}` : `Email template reset to default: ${label}` });
    applySavedTemplates(all);
  });
  return entry(id, next ?? undefined);
}

export async function saveEmailTemplate(rawId: string, input: Partial<Record<TemplateField, unknown>>, actor: string) {
  const id = requireId(rawId);
  return change(id, actor, { ...checked(id, input), updatedAt: new Date().toISOString(), updatedBy: actor });
}

export async function resetEmailTemplate(rawId: string, actor: string) {
  const id = requireId(rawId);
  return change(id, actor, null);
}

/** The email as it would look with sample values: the draft when given (unsaved), else what's in use. */
export function previewEmailTemplate(rawId: string, input?: Partial<Record<TemplateField, unknown>>) {
  const id = requireId(rawId);
  const m = sampleEmail(id, "jane@example.org", { text: input ? checked(id, input) : undefined, preview: true });
  return { subject: m.subject, html: m.html, text: m.text };
}

export async function sendEmailTemplateTest(rawId: string, to: string, input: Partial<Record<TemplateField, unknown>> | undefined, actor: string) {
  const id = requireId(rawId);
  const address = to.trim();
  if (!/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(address) || address.length > 254) throw new DemoInputError("Enter the address to send the test email to.");
  const text = input ? checked(id, input) : undefined;
  const r = emailRuntime();
  if (!r.apiKey || !r.from) return { ok: false, to: address, id: null, message: "Email isn't set up yet: save a Resend API key and a sender address in Settings → Email first." };
  try {
    const m = sampleEmail(id, address, { text });
    const sent = await sendEmail({ ...m, subject: `[Test] ${m.subject}` });
    await db.insert(demoAuditTable).values({ actor, action: `Email template test sent to ${address}: ${templateDef(id).label}` });
    return { ok: true, to: address, id: sent || null, message: `Sent with sample values. Resend accepted it${sent ? ` (id ${sent})` : ""}; it should arrive within a minute.` };
  } catch (err) {
    const msg = err instanceof EmailError ? err.message : "The email could not be sent.";
    return { ok: false, to: address, id: null, message: scrub(msg, 300) };
  }
}
