import { Router, type IRouter } from "express";
import {
  CheckEmailHealthResponse, GetEmailSettingsResponse, RemoveEmailSecretParams, RemoveEmailSecretResponse, SendTestEmailBody,
  SendTestEmailResponse, UpdateEmailSettingsBody, UpdateEmailSettingsResponse,
  GetEmailTemplatesResponse, SaveEmailTemplateBody, SaveEmailTemplateResponse, ResetEmailTemplateResponse,
  PreviewEmailTemplateBody, PreviewEmailTemplateResponse, SendEmailTemplateTestBody, SendEmailTemplateTestResponse,
} from "@workspace/api-zod";
import { currentAdmin } from "../lib/currentUser";
import { emailTemplatesView, previewEmailTemplate, resetEmailTemplate, saveEmailTemplate, sendEmailTemplateTest } from "../lib/emailTemplateSettings";
import { emailHealth, emailSettingsView, removeEmailSecret, saveEmailSettings, sendTestEmail } from "../lib/emailSettings";

/** Admin Settings → Email (under /admin, so admins only). Secrets are write-only: responses carry hints, never values. */
const router: IRouter = Router();

router.get("/admin/settings/email", (_req, res): void => {
  res.json(GetEmailSettingsResponse.parse(emailSettingsView()));
});

router.put("/admin/settings/email", async (req, res): Promise<void> => {
  const input = UpdateEmailSettingsBody.safeParse(req.body);
  if (!input.success) { res.status(400).json({ error: "Some email settings aren't valid. Check each field and try again." }); return; }
  res.json(UpdateEmailSettingsResponse.parse(await saveEmailSettings(input.data, currentAdmin(req))));
});

router.delete("/admin/settings/email/secrets/:name", async (req, res): Promise<void> => {
  const params = RemoveEmailSecretParams.safeParse(req.params);
  if (!params.success) { res.status(404).json({ error: "Unknown secret." }); return; }
  res.json(RemoveEmailSecretResponse.parse(await removeEmailSecret(params.data.name, currentAdmin(req))));
});

router.post("/admin/settings/email/check", async (_req, res): Promise<void> => {
  res.json(CheckEmailHealthResponse.parse(await emailHealth()));
});

router.post("/admin/settings/email/test", async (req, res): Promise<void> => {
  const input = SendTestEmailBody.safeParse(req.body);
  if (!input.success) { res.status(400).json({ error: "Enter the address to send the test email to." }); return; }
  res.json(SendTestEmailResponse.parse(await sendTestEmail(input.data.to, currentAdmin(req))));
});

/* ---------- Settings → Email templates (work.md §37) ---------- */
const templateId = (req: { params: Record<string, unknown> }) => String(req.params["id"] ?? "");

router.get("/admin/settings/email-templates", async (_req, res): Promise<void> => {
  res.json(GetEmailTemplatesResponse.parse(await emailTemplatesView()));
});

router.put("/admin/settings/email-templates/:id", async (req, res): Promise<void> => {
  const input = SaveEmailTemplateBody.safeParse(req.body);
  if (!input.success) { res.status(400).json({ error: "Fill in each part of the template (some of it is too long)." }); return; }
  res.json(SaveEmailTemplateResponse.parse(await saveEmailTemplate(templateId(req), input.data, currentAdmin(req))));
});

router.delete("/admin/settings/email-templates/:id", async (req, res): Promise<void> => {
  res.json(ResetEmailTemplateResponse.parse(await resetEmailTemplate(templateId(req), currentAdmin(req))));
});

router.post("/admin/settings/email-templates/:id/preview", (req, res): void => {
  const input = PreviewEmailTemplateBody.safeParse(req.body ?? {});
  if (!input.success) { res.status(400).json({ error: "Some of the template is too long." }); return; }
  res.json(PreviewEmailTemplateResponse.parse(previewEmailTemplate(templateId(req), input.data.template)));
});

router.post("/admin/settings/email-templates/:id/test", async (req, res): Promise<void> => {
  const input = SendEmailTemplateTestBody.safeParse(req.body);
  if (!input.success) { res.status(400).json({ error: "Enter the address to send the test email to." }); return; }
  res.json(SendEmailTemplateTestResponse.parse(await sendEmailTemplateTest(templateId(req), input.data.to, input.data.template, currentAdmin(req))));
});

export default router;
