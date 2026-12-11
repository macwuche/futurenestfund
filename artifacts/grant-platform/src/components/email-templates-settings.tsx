import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'wouter';
import { useQueryClient } from '@tanstack/react-query';
import {
  getGetEmailTemplatesQueryKey, useGetEmailTemplates, usePreviewEmailTemplate, useResetEmailTemplate, useSaveEmailTemplate, useSendEmailTemplateTest,
  type EmailTemplate, type EmailTemplatePreview, type EmailTemplates, type EmailTemplateText, type EmailTestResult,
} from '@workspace/api-client-react';
import { ArrowLeft, Check, ChevronRight, ImageIcon, Loader2, Lock, Monitor, RotateCcw, Send, Smartphone, XCircle } from 'lucide-react';
import { ErrorState, Skel, cx } from '@/components/bits';
import { ainput, card, dark, ghost, lime, SectionTitle } from '@/components/admin-bits';
import { apiError } from '@/lib/demo-state';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/hooks/use-toast';

/*
 * Admin Settings → Email templates (work.md §37): the words of every email the application sends. Placeholders such as
 * {name} are filled in when the email goes out; the layout, logo, details box, links and codes stay fixed. A live
 * preview shows the real email with sample values; nothing changes for anyone until Save.
 */

type Field = keyof EmailTemplateText;
const FIELDS: { id: Field; label: string; multiline: boolean; hint?: string }[] = [
  { id: 'subject', label: 'Subject', multiline: false },
  { id: 'heading', label: 'Heading', multiline: false },
  { id: 'body', label: 'Main text', multiline: true, hint: 'A blank line starts a new paragraph.' },
  { id: 'after', label: 'Text after the details', multiline: true },
  { id: 'button', label: 'Button label', multiline: false },
  { id: 'note', label: 'Small print', multiline: true },
];
const when = (iso: string | null) => (iso ? new Date(iso).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' }) : '');
const inUse = (t: EmailTemplate) => t.saved ?? t.defaults;
const same = (a: EmailTemplateText, b: EmailTemplateText) => FIELDS.every((f) => a[f.id] === b[f.id]);

export function EmailTemplatesSettings() {
  const q = useGetEmailTemplates();
  const [selected, setSelected] = useState<string | null>(null);
  if (q.isLoading) return <div className={cx(card, 'space-y-3 p-5')}><Skel className="h-6 w-48" /><Skel className="h-64" /></div>;
  if (q.isError || !q.data) return <div className={cx(card, 'p-5')}><ErrorState onRetry={() => q.refetch()} /></div>;
  const d = q.data;
  const current = d.templates.find((t) => t.id === selected) ?? null;
  return (
    <div className="space-y-4">
      <LogoNote d={d} />
      {current
        ? <TemplateEditor key={current.id} t={current} limits={d.limits} onBack={() => setSelected(null)} />
        : <TemplateList d={d} onOpen={setSelected} />}
    </div>
  );
}

function LogoNote({ d }: { d: EmailTemplates }) {
  return (
    <p data-testid="text-email-logo" data-shown={d.logo.shown}
      className={cx('flex items-start gap-2 rounded-xl border p-3 text-sm', d.logo.shown ? 'border-emerald-200 bg-emerald-50 text-emerald-900' : 'border-amber-200 bg-amber-50 text-amber-900')}>
      <ImageIcon className="mt-0.5 h-4 w-4 shrink-0" />
      <span>{d.logo.message} <Link href="/admin/settings/branding" className="font-semibold underline">Branding</Link></span>
    </p>
  );
}

function TemplateList({ d, onOpen }: { d: EmailTemplates; onOpen: (id: string) => void }) {
  const edited = d.templates.filter((t) => t.saved).length;
  return (
    <section className={cx(card, 'p-5')} data-testid="card-email-templates">
      <SectionTitle>Emails</SectionTitle>
      <p className="mb-4 text-sm text-slate-600">
        Change the words of any email the application sends. Links, codes, amounts and the details box are filled in for you, so an edit can't break them.
        {edited > 0 && <> <b className="font-semibold text-slate-800" data-testid="text-templates-edited">{edited} edited.</b></>}
      </p>
      <div className="space-y-5">
        {d.groups.map((g) => {
          const items = d.templates.filter((t) => t.group === g.id);
          if (!items.length) return null;
          return (
            <div key={g.id}>
              <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">{g.label}</h3>
              <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200">
                {items.map((t) => (
                  <li key={t.id}>
                    <button type="button" onClick={() => onOpen(t.id)} data-testid={`button-template-${t.id}`}
                      className="press flex min-h-[44px] w-full items-center gap-3 px-3 py-2.5 text-left hover:bg-slate-50">
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold text-slate-900">{t.label}</span>
                        <span className="block truncate text-xs text-slate-500">{inUse(t).subject}</span>
                      </span>
                      {t.saved && <span className="shrink-0 rounded-full bg-[var(--brand-soft)] px-2 py-0.5 text-xs font-semibold text-[var(--brand-ink)]" data-testid={`badge-edited-${t.id}`}>Edited</span>}
                      <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function TemplateEditor({ t, limits, onBack }: { t: EmailTemplate; limits: EmailTemplates['limits']; onBack: () => void }) {
  const qc = useQueryClient();
  const { toast } = useToast();
  const save = useSaveEmailTemplate();
  const reset = useResetEmailTemplate();
  const [text, setText] = useState<EmailTemplateText>(() => ({ ...inUse(t) }));
  const [err, setErr] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const focused = useRef<{ field: Field; el: HTMLInputElement | HTMLTextAreaElement } | null>(null);
  const dirty = !same(text, inUse(t));
  const fields = FIELDS.filter((f) => (f.id === 'button' ? t.hasButton : f.id === 'after' ? t.hasDetails || !!text.after : true));

  const refresh = (next: EmailTemplate) => qc.setQueryData<EmailTemplates>(getGetEmailTemplatesQueryKey(), (old) =>
    old && { ...old, templates: old.templates.map((x) => (x.id === next.id ? next : x)) });

  const set = (f: Field, v: string) => { setText((p) => ({ ...p, [f]: v })); setErr(''); };
  const insert = (key: string) => {
    const token = `{${key}}`;
    const target = focused.current ?? { field: 'body' as Field, el: null as unknown as HTMLTextAreaElement };
    const value = text[target.field];
    const el = target.el;
    const start = el?.selectionStart ?? value.length;
    const end = el?.selectionEnd ?? value.length;
    set(target.field, value.slice(0, start) + token + value.slice(end));
    if (el) requestAnimationFrame(() => { el.focus(); el.setSelectionRange(start + token.length, start + token.length); });
  };

  return (
    <div className="space-y-4" data-testid={`editor-template-${t.id}`}>
      <button type="button" onClick={onBack} className={cx(ghost, 'inline-flex items-center gap-1.5 px-3')} data-testid="button-templates-back">
        <ArrowLeft className="h-4 w-4" />All emails
      </button>
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] xl:items-start">
        <form noValidate className={cx(card, 'space-y-4 p-5')} data-testid="form-email-template" onSubmit={(e) => {
          e.preventDefault();
          save.mutate({ id: t.id, data: text }, {
            onSuccess: (next) => { refresh(next); setText({ ...inUse(next) }); toast({ title: 'Email template saved', description: `${t.label}: every email from now on uses it.` }); },
            onError: (e2) => setErr(apiError(e2, "The template couldn't be saved. Please try again.")),
          });
        }}>
          <div>
            <h3 className="text-lg font-bold text-slate-900" data-testid="text-template-label">{t.label}</h3>
            <p className="text-sm text-slate-500">Sent when: {t.when}.</p>
            <p className="mt-1 text-xs text-slate-500" data-testid="text-template-status">
              {t.saved ? `Edited${t.updatedBy ? ` by ${t.updatedBy}` : ''}${t.updatedAt ? ` on ${when(t.updatedAt)}` : ''}.` : 'Default text.'}
            </p>
          </div>

          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">Placeholders</p>
            <p className="mb-2 text-xs text-slate-500">Click one to put it where your cursor is. It's replaced with the real value when the email is sent.</p>
            <div className="flex flex-wrap gap-1.5" data-testid="list-placeholders">
              {t.placeholders.map((p) => (
                <button key={p.key} type="button" title={p.label} onMouseDown={(e) => e.preventDefault()} onClick={() => insert(p.key)}
                  className="press rounded-full border border-slate-300 bg-white px-2.5 py-1 font-mono text-xs text-slate-700 hover:border-[#111]" data-testid={`chip-${p.key}`}>
                  {`{${p.key}}`}
                </button>
              ))}
            </div>
          </div>

          {fields.map((f) => {
            const limit = limits[f.id];
            const v = text[f.id];
            const props = {
              id: `tpl-${f.id}`, value: v, maxLength: limit, 'data-testid': `input-template-${f.id}`,
              onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => set(f.id, e.target.value),
              onFocus: (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => { focused.current = { field: f.id, el: e.currentTarget }; },
            };
            return (
              <div key={f.id}>
                {f.id === 'after' && <FixedBlocks t={t} before />}
                {f.id === 'button' && t.hasButton && <FixedHint>The button's link is added for you.</FixedHint>}
                <div className="mb-1 flex items-baseline justify-between gap-2">
                  <label htmlFor={props.id} className="text-xs font-semibold uppercase tracking-wide text-slate-500">{f.label}</label>
                  <span className={cx('text-xs tabular-nums', v.length > limit * 0.9 ? 'text-amber-700' : 'text-slate-400')}>{v.length}/{limit}</span>
                </div>
                {f.multiline
                  ? <textarea {...props} rows={f.id === 'body' ? 6 : 3} className={cx(ainput, 'resize-y leading-relaxed')} />
                  : <input {...props} className={ainput} />}
                {f.hint && <p className="mt-1 text-xs text-slate-500">{f.hint}</p>}
                {f.id === 'body' && !t.hasDetails && <FixedBlocks t={t} />}
              </div>
            );
          })}

          {err && <p role="alert" className="rounded-lg bg-red-50 p-2.5 text-sm text-red-800" data-testid="error-email-template">{err}</p>}
          <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-4">
            <button className={lime} disabled={!dirty || save.isPending} data-testid="button-template-save">
              {save.isPending ? <Loader2 className="inline h-4 w-4 animate-spin" /> : 'Save'}
            </button>
            {dirty && <button type="button" className={ghost} onClick={() => { setText({ ...inUse(t) }); setErr(''); }} data-testid="button-template-discard">Discard changes</button>}
            {!same(text, t.defaults) && !t.saved && (
              <button type="button" className={ghost} onClick={() => setText({ ...t.defaults })} data-testid="button-template-defaults">Use the default text</button>
            )}
            {t.saved && (confirmReset ? (
              <span className="flex flex-wrap items-center gap-2" data-testid="confirm-template-reset">
                <span className="text-sm text-slate-700">Go back to the default text?</span>
                <button type="button" className={dark} disabled={reset.isPending} data-testid="button-template-reset-confirm" onClick={() => reset.mutate({ id: t.id }, {
                  onSuccess: (next) => { refresh(next); setText({ ...inUse(next) }); setConfirmReset(false); toast({ title: 'Back to the default text', description: t.label }); },
                  onError: (e2) => setErr(apiError(e2, "The template couldn't be reset.")),
                })}>Reset</button>
                <button type="button" className={ghost} onClick={() => setConfirmReset(false)}>Cancel</button>
              </span>
            ) : (
              <button type="button" className={cx(ghost, 'inline-flex items-center gap-1.5')} onClick={() => setConfirmReset(true)} data-testid="button-template-reset">
                <RotateCcw className="h-4 w-4" />Reset to default
              </button>
            ))}
          </div>
          <TestSend id={t.id} text={text} />
        </form>
        <Preview id={t.id} text={text} />
      </div>
    </div>
  );
}

function FixedHint({ children }: { children: React.ReactNode }) {
  return <p className="mb-2 flex items-center gap-1.5 text-xs text-slate-500"><Lock className="h-3.5 w-3.5 shrink-0" />{children}</p>;
}

/** Where the parts the admin can't edit sit in the email. */
function FixedBlocks({ t, before }: { t: EmailTemplate; before?: boolean }) {
  const parts = [t.hasCode && 'the code', t.hasDetails && 'the details box (amounts, reference, status…)'].filter(Boolean);
  if (!parts.length || (before && !t.hasDetails)) return null;
  return (
    <div className="my-3 flex items-center gap-2 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-600" data-testid="block-fixed">
      <Lock className="h-3.5 w-3.5 shrink-0" />Here the email shows {parts.join(' and ')}, filled in for you.
    </div>
  );
}

function Preview({ id, text }: { id: string; text: EmailTemplateText }) {
  const preview = usePreviewEmailTemplate();
  const [result, setResult] = useState<EmailTemplatePreview | null>(null);
  const [err, setErr] = useState('');
  const [phone, setPhone] = useState(false);
  const [height, setHeight] = useState(600);
  const frame = useRef<HTMLIFrameElement>(null);
  const draft = useMemo(() => JSON.stringify(text), [text]);
  // Debounced: the preview follows typing about half a second behind.
  useEffect(() => {
    const timer = setTimeout(() => preview.mutate({ id, data: { template: JSON.parse(draft) as EmailTemplateText } }, {
      onSuccess: (r) => { setResult(r); setErr(''); },
      onError: (e) => setErr(apiError(e, "The preview couldn't be made.")),
    }), 450);
    return () => clearTimeout(timer);
  }, [id, draft]); // eslint-disable-line react-hooks/exhaustive-deps
  // Fit the frame to the email: shrink it first, or a narrower width would keep the old (taller) height.
  const fit = () => {
    const f = frame.current; const doc = f?.contentDocument;
    if (!f || !doc) return;
    f.style.height = '0px';
    const h = doc.documentElement.scrollHeight;
    f.style.height = '';
    if (h) setHeight(h + 8);
  };
  useEffect(() => { const timer = setTimeout(fit, 350); return () => clearTimeout(timer); }, [phone]); // after the width transition
  return (
    <section className={cx(card, 'p-5 xl:sticky xl:top-24')} data-testid="card-template-preview">
      <SectionTitle action={
        <div className="flex gap-1" role="group" aria-label="Preview width">
          <button type="button" aria-pressed={!phone} onClick={() => setPhone(false)} className={cx('press rounded-lg p-2', !phone ? 'bg-[#111] text-white' : 'text-slate-600 hover:bg-slate-100')} data-testid="button-preview-desktop" title="Desktop"><Monitor className="h-4 w-4" /></button>
          <button type="button" aria-pressed={phone} onClick={() => setPhone(true)} className={cx('press rounded-lg p-2', phone ? 'bg-[#111] text-white' : 'text-slate-600 hover:bg-slate-100')} data-testid="button-preview-phone" title="Phone"><Smartphone className="h-4 w-4" /></button>
        </div>
      }>Preview</SectionTitle>
      <p className="mb-2 text-xs text-slate-500">With sample values. {preview.isPending && <Loader2 className="inline h-3 w-3 animate-spin" />}</p>
      {err && <p role="alert" className="mb-2 rounded-lg bg-amber-50 p-2.5 text-xs text-amber-900" data-testid="error-template-preview">{err}</p>}
      {result ? (
        <>
          <p className="mb-2 break-words rounded-lg bg-slate-50 px-3 py-2 text-sm"><span className="text-slate-500">Subject: </span><b className="font-semibold text-slate-900" data-testid="text-preview-subject">{result.subject}</b></p>
          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-[#F3F4F6]">
            <iframe ref={frame} title="Email preview" srcDoc={result.html} sandbox="allow-same-origin" onLoad={fit} data-testid="frame-template-preview"
              className="mx-auto block border-0 transition-[width]" style={{ width: phone ? 375 : '100%', maxWidth: '100%', height }} />
          </div>
        </>
      ) : !err && <Skel className="h-96" />}
    </section>
  );
}

function TestSend({ id, text }: { id: string; text: EmailTemplateText }) {
  const { me } = useAuth();
  const test = useSendEmailTemplateTest();
  const [to, setTo] = useState(me?.email ?? '');
  const [result, setResult] = useState<EmailTestResult | null>(null);
  const [err, setErr] = useState('');
  const send = () => {
    setResult(null); setErr('');
    if (!to.trim()) return setErr('Enter the address to send the test email to.');
    test.mutate({ id, data: { to: to.trim(), template: text } }, {
      onSuccess: setResult,
      onError: (e) => setErr(apiError(e, "The test email couldn't be sent.")),
    });
  };
  return (
    <div className="border-t border-slate-100 pt-4" data-testid="form-template-test">
      <label htmlFor="tpl-test-to" className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">Send this version as a test</label>
      <div className="flex flex-wrap gap-2">
        <input id="tpl-test-to" type="email" className={cx(ainput, 'min-w-0 flex-1 basis-48')} placeholder="you@example.org" value={to}
          onChange={(e) => { setTo(e.target.value); setErr(''); }} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); send(); } }} data-testid="input-template-test-to" />
        <button type="button" className={cx(dark, 'inline-flex items-center gap-1.5')} disabled={test.isPending} onClick={send} data-testid="button-template-test">
          {test.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}Send test
        </button>
      </div>
      <p className="mt-1 text-xs text-slate-500">Uses sample values and what's on screen, saved or not. The subject starts with [Test].</p>
      {err && <p role="alert" className="mt-2 text-xs text-red-700" data-testid="error-template-test">{err}</p>}
      {result && (
        <p role="status" data-testid="text-template-test-result" data-ok={result.ok}
          className={cx('mt-2 flex gap-2 rounded-lg p-2.5 text-xs', result.ok ? 'bg-emerald-50 text-emerald-900' : 'bg-red-50 text-red-900')}>
          {result.ok ? <Check className="h-4 w-4 shrink-0" /> : <XCircle className="h-4 w-4 shrink-0" />}<span className="break-words">{result.message}</span>
        </p>
      )}
    </div>
  );
}
