import { afterEach, describe, expect, it } from "vitest";
import { checkTemplate, defaultTemplate, fill, readSavedTemplate, TEMPLATE_IDS, TemplateInputError, templateDef } from "./emailTemplateCatalog";
import { authEmail, moneyEmail, notificationEmail, sampleEmail, setEmailLogo, setSavedTemplates } from "./emailTemplates";

describe("email template catalogue (work.md §37)", () => {
  afterEach(() => { setSavedTemplates({}); setEmailLogo(null); delete process.env["APP_URL"]; });

  it("has 29 templates, each default valid and using only its own placeholders", () => {
    expect(TEMPLATE_IDS).toHaveLength(29);
    for (const id of TEMPLATE_IDS) expect(checkTemplate(id, defaultTemplate(id))).toEqual(defaultTemplate(id));
  });

  it("fills placeholders once, and tidies a missing name", () => {
    expect(fill("Hi {name},", {})).toBe("Hi,");
    expect(fill("Hi {name}, {x}", { name: "{x}", x: "y" })).toBe("Hi {x}, y");
  });

  it("refuses unknown placeholders, empty required fields and over-long text", () => {
    expect(() => checkTemplate("recovery", { ...defaultTemplate("recovery"), body: "Hi {amount}" })).toThrow(/\{amount\} isn't available/);
    expect(() => checkTemplate("recovery", { ...defaultTemplate("recovery"), button: " " })).toThrow(/button's label/);
    expect(() => checkTemplate("signup", { ...defaultTemplate("signup"), subject: "x".repeat(151) })).toThrow(TemplateInputError);
    expect(() => checkTemplate("signup", { ...defaultTemplate("signup"), body: 5 as unknown as string })).toThrow(/enter text/);
  });

  it("puts subject lines on one line and drops a button label on an email without a button", () => {
    const t = checkTemplate("email", { ...defaultTemplate("email"), subject: "A\r\nB", button: "Ignored" });
    expect(t.subject).toBe("A B");
    expect(t.button).toBe("");
    expect(readSavedTemplate("email", { subject: "" })).toBeNull();
  });

  it("uses a saved template, escapes values and keeps the sign-in link and button fixed", () => {
    setSavedTemplates({ recovery: { ...defaultTemplate("recovery"), subject: "Reset for {name}", body: "Dear {name},\n\nLine one\nline two", button: "Go" } });
    const m = authEmail("recovery", "a@x.org", { name: "<b>Ann</b>", link: "https://app.example.org/auth/confirm?token_hash=t&type=recovery" });
    expect(m.subject).toBe("Reset for <b>Ann</b>");
    expect(m.html).toContain("Dear &lt;b&gt;Ann&lt;/b&gt;,");
    expect(m.html).toContain("Line one<br>line two");
    expect(m.html).toContain('href="https://app.example.org/auth/confirm?token_hash=t&amp;type=recovery"');
    expect(m.text).toContain("Go: https://app.example.org/auth/confirm");
  });

  it("deposit and withdrawal emails are separate templates", () => {
    setSavedTemplates({ withdrawal_approved: { ...defaultTemplate("withdrawal_approved"), heading: "Paid out from your {balance}" } });
    const d = { amountCents: 100, reference: "R1", date: "today", source: "deposit" as const };
    expect(moneyEmail("request_approved", "a@x.org", "A", { ...d, request: "Withdrawal" }, "https://x/").text).toContain("Paid out from your account balance");
    expect(moneyEmail("request_approved", "a@x.org", "A", { ...d, request: "Deposit" }, "https://x/").text).toContain("Deposit approved");
  });

  it("previews a draft without saving it", () => {
    const draft = { ...defaultTemplate("notification"), heading: "Draft heading" };
    expect(sampleEmail("notification", "a@x.org", { text: draft }).html).toContain("Draft heading");
    expect(notificationEmail("a@x.org", "A", "Hello", "https://x/").html).not.toContain("Draft heading");
    for (const id of TEMPLATE_IDS) expect(sampleEmail(id, "a@x.org").subject.length).toBeGreaterThan(3);
    expect(templateDef("reauthentication").code).toBe(true);
  });

  it("shows the logo on top when there's a logo and APP_URL, else the name", () => {
    setEmailLogo("/api/branding/email-logo.png?v=abc");
    expect(notificationEmail("a@x.org", "A", "Hi", "https://x/").html).not.toContain("<img");
    process.env["APP_URL"] = "https://app.example.org/";
    const m = notificationEmail("a@x.org", "A", "Hi", "https://x/");
    expect(m.html).toContain('<img src="https://app.example.org/api/branding/email-logo.png?v=abc" alt="GrantApp"');
    expect(sampleEmail("notification", "a@x.org", { preview: true }).html).toContain('<img src="/api/branding/email-logo.png?v=abc"');
  });
});
