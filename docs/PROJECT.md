# GrantApp: project documentation

_Last updated 2026-11-25 · branch `user-side-redesign` · Phases 0–5, 7, 8, 10–14 complete; Phase 6: 6.1–6.6 done (6.6 in code, ClamAV not installed on the server yet); Phase 9: 9.1–9.4 done, 9.5 planned · **live at https://access.futurenestfund.org** (`fbe19d2` deployed 2026-12-11: email templates, logo on top of emails; before that `14c1996`, 2026-11-25: Sign in as user; before that `3ccd6c3`, card review, no demo data; before that `713229c`, Mail box). Email setup in Admin → Settings → Email (DEPLOY step 10) still to do. **2026-11-25:** saved cards go back to admin review (migration 0018), and the demo wording and sample-data seeding are removed from real deployments; deployed at `3ccd6c3`. **Phase 15 (2026-11-25):** admin "Sign in as user" (`94ad341`, no migration), built and tested, **deployed 2026-11-25 at `14c1996`**. **Phase 16 (2026-12-11):** email templates the admin edits, logo on top of every email; built, tested and **deployed 2026-12-11 at `fbe19d2`** (migration 0019)._

A grant-management web app with two workspaces: **applicants** apply for grants and manage funding; **administrators** review applications, money requests and identity documents. Grants, balances and cards are **sample data**: no payment processor, card network or OCR is connected.

Secret values (passwords, keys, connection strings) are **not** in this file. They're in the git-ignored [`secrets.local.md`](../secrets.local.md) in the project root, and belong in Replit Secrets / the VPS environment. Day-by-day build notes and test logs are in [`work.md`](../work.md); the short engineering guide is [`replit.md`](../replit.md).

### Progress at a glance

| Phase | What it delivered | Status |
|---|---|---|
| 0 | Applicant workspace rebuilt to the reference design | Done |
| 1 | Applications, milestones and notifications stored on the server | Done |
| 2 | File uploads: identity documents, proposal files, profile photos | Done |
| 3 | Admin operations: ledger, deposit / withdrawal / KYC queues, application decisions | Done |
| 4 | Real accounts on Supabase: sign-in, API auth, email through Resend, Settings security; then a hardening pass (RLS, `app_api` role, migrations, CSP, rate limits, unit tests) | Done (4.5 two-factor dropped by decision) |
| 5 | Admin controls: withdrawal emails, limits, audit-log viewer, users directory, debits, card controls, profile photos | Done (5.1–5.7) |
| 6 | Finish and harden: matchmaking, applicant card controls, phone polish, error monitoring | 6.1–6.5 done 2026-10-30/31; **6.5: deployed on the EU VPS at https://access.futurenestfund.org on 2026-10-31** ([`docs/DEPLOY.md`](DEPLOY.md), record in [`server.md`](../server.md)); **6.6 virus scanning of uploads: code done 2026-11-01**, off until ClamAV is installed on the server (DEPLOY step 11, memory decision); 6.7 shared rate limits (only with several servers) |
| 8 | User dashboard: balance cards | 8.1 done 2026-11-02, deployed at `62ec3aa` (`work.md` §14); **8.2 built and tested 2026-11-05** (`work.md` §19): Account balance / Grant balance / Successful deposit, eligible amount removed, "deposit balance" renamed "account balance" everywhere users see it; deployed at `1b2a4c0` |
| 9 | Remaining backlog: card activation queue (9.1), shared rate limits (9.2, was 6.7), fees and card sales (9.3), tier rules (9.4), any number of cards and withdrawal fees per tier (9.5) | **9.1** done 2026-11-04 (`4300a48`); **9.2** (`3f7ef8a`, deployed at `a1072f6`; off on the VPS unless Redis is set up); **9.3** (`711ec58`, migration 0010; its open choices answered 2026-11-06, `work.md` §17h); 9.1 and 9.3 deployed 2026-11-05 at `dc386f9`; **9.4 tier rules** built and tested 2026-11-06 (`924fffb`, `work.md` §22), **deployed at `2ad3f00`** (migration 0012 + Supabase 0006); **9.5 planned** (`work.md` §23), waits for your go |
| 10 | Payment gateway: admin-made deposit and withdrawal methods (logo, amount rule, custom fields, payment proof); withdrawals from the grant and/or deposit balance; optional approval note | Built and tested 2026-11-04 (`work.md` §16), committed `e183fb3`; deployed 2026-11-05 at `dc386f9` (migration 0009 + Supabase 0004) |
| 11 | Grant plans: admin-made plans (industry, award, application fee, logo, own application form with file uploads); industries (admin-managed, chosen at sign-up, drive recommendations); the application fee is charged on approval and may take the account balance below $0; matchmaking, the sample grants and the free-form application removed | **Built and tested 2026-11-05** (`work.md` §20, migration 0011 + Supabase 0005); committed `010d4b9`; deployed 2026-11-05 at `f39c238` |
| 12 | Branding: the admin sets the application's name, one brand colour for both sides (live preview; readable text worked out for any colour) and a logo (upload or link); shown everywhere, emails included; open screens follow within 15 s | **Built and tested 2026-11-06** (`work.md` §24, migration 0013), committed `1c4b760`, **deployed 2026-11-06** |
| 13 | Card payments: customers save the physical card they collected at the office (number and CVV encrypted) and add funds from it or are paid to it through a **Saved card** payment method; admins get **Card Payments** (overview and analytics, saved cards with block / unblock and an audited "Show card details", a reported list for lost / stolen / expired cards, the card request queue) | **Deployed 2026-11-20** (`a93e715`, migration 0015 + Supabase 0007). **Changed 2026-11-20:** cards active as soon as saved (migration 0016). **Changed back 2026-11-25:** a saved card is **under review** until an admin approves or declines it (migration 0018); **deployed 2026-11-25** at `3ccd6c3` |
| 14 | Mail box: Gmail-style admin Mail (`/admin/mail`) for mailboxes on the domain (e.g. support@futurenestfund.org): receive through Resend's webhook, read, reply / reply all / forward, attachments, drafts, undo send, search, folders, shortcuts; Settings → Email sets up the domain, DNS checks, webhook, mailboxes and designed signatures (logo, colour, footer); system emails come from the system mailbox. Full record: [`email.md`](../email.md) | **Deployed 2026-11-20** (`713229c`, migration 0017 + Supabase 0008); setup in Settings → Email still to do (DEPLOY step 10) |
| 13b | Card review and no demo data (2026-11-25): saved cards wait for an admin's approval; no demo wording or sample-data seeding on the live site (`work.md` §33–35) | **Deployed 2026-11-25** at `3ccd6c3` (migration 0018) |
| 15 | Admin "Sign in as user": from a user's page, open their account in a new tab with the admin's own sign-in (no user password or session); banner and tab title in that tab; everything done there is recorded under the admin's name | **Built and tested 2026-11-25** (`work.md` §36), committed `94ad341`; no migration; **deployed 2026-11-25** at `14c1996` |
| 16 | Email templates: Settings → Email templates edits the words of all 29 emails (subject, heading, text, button, small print) with placeholders, live preview, test send and reset; the Branding logo on top of every email | **Built and tested 2026-12-11** (`work.md` §37), committed and **deployed at `fbe19d2`** (migration 0019) |
| 7 | UI overhaul: admin email settings + health checks, Settings rebuilt, one design system, admin layout, admin tables on phones, applicant fixes (review scored the UI 67/100) | Done: 7.1 on 2026-10-31, 7.2–7.7 on 2026-11-01 ([`work.md`](../work.md) §13 and the log after it) |

What still needs you is listed in §12 (go-live checklist) and §15 (open items).

---

## Contents

1. [What's built](#1-whats-built)
2. [Tech stack](#2-tech-stack)
3. [Code layout](#3-code-layout)
4. [Supabase project](#4-supabase-project)
5. [Sign-in and roles](#5-sign-in-and-roles)
6. [Database, RLS and migrations](#6-database-rls-and-migrations)
7. [Email](#7-email)
8. [Security controls](#8-security-controls)
9. [Configuration (every environment variable)](#9-configuration-every-environment-variable)
10. [Commands](#10-commands)
11. [Testing](#11-testing)
12. [Deployment and go-live checklist](#12-deployment-and-go-live-checklist)
13. [Decisions](#13-decisions)
14. [History (commits)](#14-history-commits)
15. [Open items and next steps](#15-open-items-and-next-steps)

---

## 1. What's built

### Applicant workspace (navy theme)
Menu in groups: **Overview** (Dashboard, My Applications (+ detail page), Milestones) · **Find funding** (Grants) · **Track** (Funding Tracker, Reports) · **Money** (Cards, Transactions, Withdrawals, Add funds) · Settings and Help Centre at the bottom. Phones keep the bottom tab bar and a New Application button on the dashboard.

- **Dashboard:**
  - three balance cards (8.1, meanings from 8.2): **Account balance** (the main balance = the deposit balance: successful deposits minus fees and charges, card purchases and top-ups, withdrawals from it; links to Transactions), **Grant balance** (awards minus withdrawals from it, with the number of approved awards), **Successful deposit** (running total of approved deposits at their full amount before the fee, plus admin top-ups and the opening balance; only goes up; "N approved deposits")
  - setup cards: **Choose your industry** (opens a picker) and **Apply for a grant** (opens Grants); each is marked complete by the server (industry chosen / an application submitted)
  - the Account balance card can show a negative figure after an application fee, with "Your next deposit covers it first"
  - grant highlights
- **Grants** (`/grants`, Phase 11): the enabled grant plans, **Recommended for you** first (the user's industry, and plans open to all industries), then the others; search and an industry filter. A plan card shows its logo (or initials, e.g. **SG**), industry, award (or its range, e.g. $1,000.00 – $10,000.00) and application charge.
- **Applying** (`/grants/:planId`): the plan's description → (a **range** plan: the amount they're requesting, between its minimum and maximum, with the charge on it) → its own form (text, long text, number, email, phone, date, dropdown, **file**) → a **summary** (what you receive if approved, the application fee, every answer and file name) → submit. **Nothing is charged on submit.** "New Application" opens Grants.
- **Applications:** list with filters, detail page with the plan, the award, the fee status (charged only if approved / charged on approval / not charged), the answers with file downloads, and a status timeline.
  - When changes are requested on a plan application, the applicant edits the answers (a file not replaced stays attached) and, for a range plan, the amount (within the range as it was when they applied), and resubmits with an optional note.
  - When an admin approved less than asked, the detail page shows "You asked for …" under the award.
  - Applications from before plans keep their old flow: reply with a note and documents (attach up to 5).
  - Applications can be withdrawn; a declined or withdrawn application is never charged.
- **Money:**
  - deposit and withdrawal requests go through a **payment method** the admin created (Phase 10): the applicant picks a method (logo, name, amount rule), reads its instructions, enters an amount within its minimum/maximum or picks one of its fixed amounts, fills in its fields (e.g. wallet address, network, account number) and, for deposits when the method asks for it, attaches a **payment proof** (image or PDF, virus-scanned, stored with the request in one transaction)
  - checked server-side: the method's rules, 2 decimals, $0.01 to $1M, freezes, KYC rules, withdrawal limits (the stricter of the method and the limits wins), and withdrawals can't exceed the available amount of the chosen balance
  - withdrawals come from the **grant balance**, the **account balance** (`deposit` in the API), or either (the applicant chooses), as the admin set for that user; the default is grant only
  - **fees (9.3):** a method can have a fee (fixed or a percentage). A withdrawal fee is paid from the account balance on top of the amount (held while the request waits, taken on approval, released on decline); a deposit fee comes out of the amount (deposit $100 with a $3 fee → $97 credited). The form shows the fee and the total or what they'll receive as they type
  - **buying cards (9.3):** Cards → *Get a card* lists the card types the admin put on sale, with each kind's total (price + fee, e.g. $10 + 1% = $10.10), paid from the account balance. One virtual and one physical card at a time. **Top up** an active card from the account balance, no fee
  - transactions list (real ledger entries plus requests; filters include fees, card purchases and card top-ups)
  - balances and sample cards: the applicant can freeze and unfreeze their own card (a card an administrator froze stays locked to them), see card details, and say a physical card has arrived to ask for it to be activated (if an admin declines, the card shows why and they can ask again)
- **Your tier** (`/tier`, 9.4; from Settings, the dashboard's **Upgrade to Tier N** setup card and every upgrade message): what the user's tier allows and what each tier includes, then the next tier's upgrade form → summary → send, and the request's status (being reviewed / approved with the note / declined with the reason, send again). One tier at a time, one open request at a time.
- **Tier limits** (9.4): a withdrawal or card top-up over the tier's limit is refused with a message saying which limit and "Upgrade to Tier N to raise your limits", an **Upgrade your account** button and an on-screen message; the bell gets a notification and an email with a button to `/tier` (at most once a day). No upgrade is offered when the user has custom limits or no higher tier has a form. The card shop shows cards the tier can't buy as locked with the tier that can, and a physical card asks for a virtual card first.
- **Milestones:** add, tick, delete (stored per user).
- **Notifications:** the bell (polled every 30 s), plus an **email** for each notification when enabled. Deposit and withdrawal requests get dedicated emails when placed, approved and declined (with a reference, and the reason for a decline). An admin can override a user's email and in-app notifications (always on / always off).
- **Settings:**
  - profile (name, phone, Telegram) and profile photo
  - **identity verification**: upload a government ID and proof of address, see status and rejection reasons
  - account panel with an **email-notifications switch**
  - **Your industry** (Phase 11): change it at any time; it decides which grants are recommended
  - **Account tier**, linking to **Your tier**
  - **Sign-in & security**: change password, sign out of other devices, sign out everywhere
- **Funding Tracker, Reports** (with CSV downloads) and a **Help Centre** FAQ. (Grant matchmaking, Grant categories and Grant Search, with their 12 sample grants, were removed in Phase 11.)

### Admin workspace (black / lime "command center")
Pages: Dashboard, Users, Grant Plans, Transactions, Deposit Page, Withdrawal Page, Payment Gateway, KYC Page, Card Requests, Tier Upgrades, Settings (the written admin spec's menu plus later additions). Application review lives under Users (`/admin/users/:userId/applications/:id`).

- **Dashboard:**
  - KPIs: pending applications, KYC, deposits, withdrawals, card activations, **fees this month** (and all time; links to the ledger filtered to fees)
  - six-month money in/out chart
  - real system health: database round trip, audit-log integrity
  - review queue, cards waiting to be activated, and recent activity
- **Users / inspector:**
  - directory: search, status filter, sort by name / joined / tier / status / balances, 25 per page (state kept in the address bar; cards on phones)
  - edit profile; tier; account freeze
  - per-user rules: KYC for deposits / withdrawals; email and in-app notification overrides (user's choice / always on / always off)
  - credit and **debit** balances (a debit needs a reason shown to the user, never goes below $0 or below what pending withdrawals hold, and asks for confirmation)
  - **cards:** issue a sample card of any type (virtual active at once, physical pending until marked issued), charged at the type's price + fee from the account balance unless **Free of charge** is ticked; **Top up** moves money from the account balance to the card account (the card account has no plain Credit any more); freeze / unfreeze with a reason shown to the user (also locks a card the user froze themselves), cancel (permanent); shows who froze a card and when a user asked for a physical card to be activated
  - **profile photo:** upload or remove the user's photo (same checks and re-encoding as the applicant's own upload; removal asks first). Audited, and the user is notified.
  - the user's applications and KYC documents
  - **Sign in as user** (Phase 15): opens the user's own workspace in a new tab, using the admin's sign-in (the user's password and sessions are never touched; the admin's own tab stays the admin workspace). That tab shows a banner "Signed in as <name> (<email>) by <admin>", its title starts "As <name>", and **Exit and close tab** leaves it. Signing out there never signs the admin out; Sign-in & security (password, sessions) is hidden. Opening it writes an audit entry ("Administrator signed in as this user"); every change made there is recorded in the audit log, ledger and application history as "<admin email> (signed in as <name>)", never as the user. The user still gets the normal notifications and emails for what is done on their account. If the admin signs out, or the user is deleted, the tab drops the user
- **Application review:** Submitted → Review → Approved / Declined / Changes requested, with notes. Shows the plan, the application form's answers (files open in a new tab) and the fee. For a range plan the panel shows the amount requested and the range, and the Approve dialog takes the **amount to approve** (requested by default; less, down to the minimum; the % charge follows). Approving credits the award to the grant balance and, for a plan with a fee, charges the **application fee** from the account balance in the same step (ledger kind `Application fee`), even below $0; the panel spells out the account balance before and after.
- **Grant Plans** (`/admin/grant-plans`, Phase 11): create, edit, switch on/off and delete plans: name, description, industry (or All industries), award: **fixed** ($1–$10,000,000) or a **range** the applicant chooses from (minimum and maximum), application charge (fixed or % of the award, never more than the award or the minimum; a range plan's % is worked out on the amount requested, then approved), logo (upload or `https://` link, else initials), and the application form (up to 30 fields, 10 of them files; same builder as Payment Gateway plus **File upload**). A live preview shows the applicant's view. Applications keep a copy of the plan as it was, so edits never change them; a plan with applications can only be switched off. Audited.
- **Deposit / Withdrawal queues:** approve (with an optional note shown to the applicant) or decline (decline needs a reason). Each request shows its method, the applicant's answers, the payment proof (preview / download) and, for withdrawals, the balance it's paid from. Freezes, balances, KYC and the user's open withdrawal balances are re-checked at approval time. A pending withdrawal above the user's current limit is flagged.
- **Payment Gateway** (menu group → Deposit / Withdrawal, `/admin/payment-gateway/deposit|withdrawal`): create, edit, enable / disable, reorder and delete methods. A method has a logo (uploaded, or downloaded once from an `https://` link with private / internal addresses refused, re-encoded to WebP), a name (unique per kind), an amount rule (minimum and maximum, either optional, or up to 10 fixed amounts), instructions, up to 20 fields (short / long text, number, email, phone, date, dropdown; required or optional; placeholder and help) and, for deposits, payment proof required / optional / off, and a **fee** (fixed or %, never negative; 9.3). A live preview shows the applicant's form. Requests keep a copy of the method as it was, so edits never change them; a used method can only be disabled. Every change is audited.
- **Withdraw from** (inspector → Limits): grant balance / account balance / both, per user; audited, the user is notified. A debit can't eat into what pending withdrawals from that balance hold.
- ~~Eligible amount~~: removed in 8.2 (2026-11-05). Its columns from migration 0008 stay in the database, unused.
- **Withdrawal limits:** each **tier's** max per request and daily total (last 24 h, under review + approved), set in Settings → Tiers (9.4; they replaced the platform-wide limits), and optional custom limits per user that replace their tier's. Enforced by the server when the applicant places a request.
- **Tier Upgrades** (`/admin/tiers`, 9.4; menu after Card Requests, with the waiting count; a dashboard KPI and queue): users' upgrade forms, oldest first, with their answers and files and their identity-verification status (for information). **Approve** (the tier goes up at once; optional note) or **decline** with a reason the user sees (they can send the form again). Approving is refused if the user's tier changed since they asked. Audited; the user is notified in the app and by email.
- **Cards and tiers** (9.4): an admin may issue any card type from the inspector (a note says when it's outside the user's tier), but nobody gets a physical card without a virtual card first.
- **Transactions:** the full ledger with filters, search, pagination, totals and **CSV export** (spreadsheet-formula injection neutralised).
- **Card Requests** (`/admin/cards`, 9.1): physical cards still being issued, in two tabs: *Activation requested* (the user says it arrived; oldest first, with how long it's waited) and *Awaiting delivery*. Activate, or decline with a reason the user sees (the card stays pending and they can ask again). The menu item shows how many requests are waiting. Audited; the user is notified.
- **KYC:** a document queue with previews; approve or reject (with a reason). The verification level is recomputed.
- **Settings** (`/admin/settings/<section>`, side menu on desktop, tabs on phones):
  - **General:** global freeze (with a confirmation and a reason) and the security rules
  - **Branding** (`/admin/settings/branding`): the application's **name**, its **brand colour** (swatches, colour picker or hex) and **logo** (upload or an https link, downloaded once and stored). One colour drives both sides: buttons, links, highlights and the admin's accents; text on it is worked out to stay readable. The screen previews changes live; saving applies them everywhere (other open screens within 15 seconds), including the sign-in pages, tab title and icon, and every email. Audited
  - **Email:** Resend key, sender, signature, health checks, test email (§7)
  - **Email templates** (`/admin/settings/email-templates`, Phase 16): the words of every email (29, by group: sign-in, notifications, deposits, withdrawals, tiers, cards, test): subject, heading, main text, text after the details, button label, small print, with placeholders such as `{name}` / `{amount}` (click to insert; unknown ones refused). The layout, logo, details box, sign-in links and codes stay fixed. Live preview with sample values (desktop / phone), **Send test**, **Reset to default**. Defaults are the original wording. Audited
  - **Tiers** (`/admin/settings/tiers`, 9.4; the old `/admin/settings/limits` redirects here): per tier (1–3), the withdrawal limits (per request, per 24 h), card top-up limits (per top-up, per 24 h), which card types it may buy (virtual / physical, on top of what Settings → Cards puts on sale), and for Tiers 2 and 3 the **upgrade form** (introduction + fields, same builder as Grant Plans, file uploads included; off = nobody can ask for that tier). A live warning when a tier may buy a physical card but no virtual card. Audited
  - **Cards** (`/admin/settings/cards`, 9.3): switch each card type on or off (Visa Debit, Visa Credit, Mastercard Debit, Mastercard Credit, Amex Platinum) and set its virtual and physical price and fee (fixed or %), with the total the user pays. Empty price = that kind isn't sold; 0 = free. Audited. Credit cards are a name only: no credit line, they spend what's topped up
  - **Industries** (`/admin/settings/industries`, Phase 11): the list users choose from (40 to start), with how many plans and users use each; add, rename, remove (not while a plan uses it; its users are asked to choose again)
  - **Monitoring:** where errors go (server log, plus Sentry when configured), a "Send test errors" button that raises one server and one browser error and shows their references, **upload virus scanning** status (Scanning / Not answering / Off, with the ClamAV version) and **rate limits** (This server / Shared (Redis) / Redis not answering)
  - **Audit log:** a link to the full log
  - **Your account:** the admin's own profile photo (shown in the sidebar and as the header avatar, which links here) and **Sign-in & security**
- **Audit log** (`/admin/audit`, from Settings, the dashboard and each user's audit trail): every recorded change, searchable and filterable by user (or platform-wide), who did it and date, 25 per page, with CSV export.
- **Header search** across users, applications, ledger entries and the audit log.

### Platform
- **Real accounts:** sign up (with email confirmation), sign in, forgot / reset password, sign out, confirmation via email links. Admins and applicants are kept in their own workspaces.
- **Money integrity:** money is stored in integer cents.
  - Every money movement is a row in an **append-only ledger**.
  - Approvals lock rows and write ledger + audit + notification in one transaction.
  - The audit log, ledger and application history **can't be edited or deleted**; database triggers refuse it.
- **Uploads** are stored on the API server's disk.
  - The real file type is read from the bytes.
  - Images are re-encoded with sharp, stripping EXIF/GPS.
  - PDFs with scripts or attachments and macro-enabled Word files are refused; 10 MB cap.
  - Files are served owner-only with a sandbox CSP.
  - **Virus scanning** (6.6, `lib/virusScan.ts`): with `CLAMAV_SOCKET` (or `CLAMAV_HOST`) set, every upload is streamed to a ClamAV daemon first, before the type check or any decoder. A flagged file is refused ("didn't pass the virus scan") and logged with its signature; nothing is written. While the scanner is down, uploads answer 503 "try again" (fail closed; `CLAMAV_FAIL_OPEN=1` accepts them unscanned instead). Off until ClamAV is installed on the server.
- **Email** for everything (sign-in emails and notifications) through Resend. This is built and tested, but waiting for go-live settings (§12).
- **Error monitoring:** every response carries a random `X-Request-Id`, also on every log line.
  - A server error shows the user only "contact support with reference `1a2b3c4d`" (the first 8 characters of the request id); the details go to the log.
  - Browser crashes (uncaught errors, failed promises, the "Something went wrong" screen) are reported to the API, even when signed out, and the crash screen shows a reference too.
  - With `SENTRY_DSN` set, errors also go to Sentry (EU region) or GlitchTip, without the user, cookies, headers, IP or query strings, and with emails, tokens, secrets and long numbers removed from messages.
- **Phones:** every page was audited at 390 px: 44 px tap targets, no sideways scrolling, bell, menu and search reachable. The admin header is one 64 px row (search opens from an icon); the ledger and request decisions become cards.
- **Look:** one typeface (Inter) on both sides; amounts in tabular figures; the brand colour (Admin → Settings → Branding, navy by default) on both sides, with the admin side's black menu.

---

## 2. Tech stack

| Area | Choice |
|---|---|
| Language / runtime | TypeScript 5.9, Node.js 24, pnpm workspaces |
| Web app | React 19 + Vite 7 + Wouter + Tailwind v4, React Query; forms with React Hook Form + Zod |
| API | Express 5 under `/api`, contract in OpenAPI 3.1 (`lib/api-spec/openapi.yaml`). Orval generates the React Query hooks and Zod validators. |
| Database | Postgres via Drizzle ORM: **Supabase** (production) or Replit Postgres (development fallback) |
| Auth | **Supabase Auth** (email + password, email confirmation), supabase-js **2.117.3** pinned, PKCE flow; API verifies tokens with `jose` |
| Email | **Resend** (Supabase Send Email Hook + notification outbox) |
| Images | sharp |
| Tests | Vitest 5.0.3 (`pnpm test`, committed) + headless-Chromium suites in the git-ignored `.unlazy/` |

---

## 3. Code layout

| Path | What |
|---|---|
| `artifacts/grant-platform/` | Web app. `src/App.tsx` (routes + `AuthGate`), `src/lib/auth.tsx` (Supabase session ↔ API), `src/pages/auth.tsx` (sign-in / sign-up / forgot / reset / `/auth/confirm`), `src/pages/applicant*.tsx`, `src/pages/admin*.tsx`, `src/components/shell.tsx` (layouts), `src/components/security.tsx` (Sign-in & security), `src/components/card-self-service.tsx` (applicant card controls), `src/lib/monitoring.ts` (browser crash reports), `src/lib/branding.tsx` (brand colour as CSS variables, name, logo; re-read every 15 s), `src/pages/applicant-tier.tsx` (Your tier), `src/pages/admin-tiers.tsx` (Tier Upgrades), `src/components/tier-settings.tsx`, `src/components/branding-settings.tsx`. **Colours:** use the `--brand…` variables, never fixed navy / lime codes; the name comes from `useBranding()` |
| `artifacts/api-server/` | API. `src/lib/auth.ts` (authentication middleware), `tokens.ts` (token verification), `rateLimit.ts`, `email.ts` / `emailTemplates.ts` / `sendEmailHook.ts` / `notificationMailer.ts`, `adminOps.ts`, `applicantRecords.ts`, `demoWorkspace.ts`, `cards.ts`, `grantPlans.ts` / `grantPlanRules.ts` / `planApplications.ts` / `industries.ts` (grant plans, applying, industries), `monitoring.ts` (scrubbing + Sentry), `actingAs.ts` (who to record while an admin is signed in as a user), `uploads.ts` / `kyc.ts` / `avatars.ts`, `demoSeed.ts`, `tierRules.ts` / `tiers.ts` (9.4 tier limits, cards per tier, upgrade requests), `branding.ts` / `brandColors.ts` (name, colour and logo; readable shades for any colour), `withdrawalLimits.ts`, `fees.ts`, `cardTypes.ts` / `cards.ts`, `paymentMethods.ts` / `paymentRules.ts` |
| `lib/db/` | Drizzle schema (`src/schema`), connection choice + pinned CA (`src/connection.ts`, `src/supabaseCa.ts`), **migrations** (`migrations/`, `supabase/migrations/`) |
| `lib/api-spec/`, `lib/api-zod/`, `lib/api-client-react/` | OpenAPI contract and generated code (`pnpm --filter @workspace/api-spec run codegen`) |
| `scripts/` | `db:migrate`, `db:app-role`, `seed:admin` |
| `.unlazy/` (git-ignored) | Browser / end-to-end test scripts and local test tools |

---

## 4. Supabase project

| Item | Value |
|---|---|
| Project name | `futurenestfund` |
| Project ref | `fybslfcepjnswcnoewgi` (the **only** project this app may use; ref `ukeikuaduqmbkkhmzewg` from the pasted details is not this app's, so never connect to it) |
| URL | `https://fybslfcepjnswcnoewgi.supabase.co` |
| Region | EU, `eu-central-1` (Frankfurt). Production server is an EU VPS, so they sit close together. |
| Postgres | 17.x (back up with a v17 `pg_dump`) |
| Session pooler host | `aws-1-eu-central-1.pooler.supabase.com:5432` |
| Publishable key (public) | `sb_publishable_nDwJDKagzxzYx9xQUiZLWA_mfZu6EgY` |
| Token signing | ES256, keys at `https://fybslfcepjnswcnoewgi.supabase.co/auth/v1/.well-known/jwks.json` |
| Database TLS root (pinned) | Supabase Root 2021 CA, SHA-256 `80:70:25:AD:50:D4:ED:21:9D:2C:9C:7D:29:9C:00:4F:82:4E:B0:0C:F7:F6:5A:FE:F6:07:D0:7B:72:E6:CA:FA`, valid to 2031-04-26 |
| Admin account | `admin@futurenestfund.org` (auth id `c1ef1ffe-496d-491d-9a1f-40450e563d77`), `app_metadata.role = admin`, email + password only |
| Database users | `postgres` (owner, for migrations and seeding) and **`app_api`** (the running API) |
| Secret key, DB password, `app_api` password, connection strings | in `secrets.local.md` |

Dashboard settings (see §12): Site URL and Redirect URLs are set to `https://access.futurenestfund.org` (2026-10-31); still to do: minimum password length (6 today, should be 8) and the Send Email hook.

---

## 5. Sign-in and roles

**Flow.**
1. The browser asks `GET /api/auth/config` (public) whether sign-in is on, and gets the Supabase URL and publishable key.
2. supabase-js (PKCE) signs the user in.
3. Every API call carries `Authorization: Bearer <access token>`.
4. Right after sign-in, and after every token refresh, the app calls `POST /api/auth/session`. That sets the HttpOnly, SameSite=Strict `gp_session` cookie on `/api`. The cookie authenticates **GET requests only**, so images and download links work but a cookie can never trigger a change (no CSRF).
5. Signing out (or switching user) clears all cached data.

**What the API checks on every request** (except `/healthz`, `/auth/config` and the email hook):
1. The token signature against the project's published keys (ES256/RS256 only), issuer, audience `authenticated`, expiry, and that it's a signed-in (non-anonymous) user. Otherwise **401**.
2. **That the session is still alive**, via Supabase `GET /auth/v1/user` (cached ≤ 60 s per token). Signed-out sessions and banned users → **401** within a minute; Supabase unreachable → **503** ("try again"), never a sign-out.
3. **The role** comes from that live answer's `app_metadata.role` (only the secret key can set it): `admin` / `root` → `/admin/*`; everyone else is an applicant → `/applicant/*`. The wrong area → **403**.

**First sign-in** creates the applicant's profile (`demo_profiles`, id `usr-<auth id>`, linked by `auth_user_id`) from the name and organization given at sign-up. It starts at tier 1, unverified, with $0. The profile email follows the account email.

**Pages:**
- `/sign-in`, `/sign-up`, `/forgot-password`, `/reset-password`
- `/auth/confirm`, where every email link lands: `?token_hash=…&type=…&next=…`, exchanged with `verifyOtp`. There are no tokens in the URL, it works on any device, scanners can't use the link up, and a used or invalid link shows "expired".

**Router rules:**
- Signed out: only the auth pages; anything else redirects to `/sign-in?next=<page>`, where `next` must be a path inside the app.
- Admins stay in `/admin`; applicants stay outside it.
- An explicit sign-out goes to a plain `/sign-in`.

**Account security:**
- Change password: re-checks the current password first, then **signs out every other session**.
- A password reset also signs out every other session.
- Sign out of other devices, and sign out everywhere (with a confirmation).
- Admins sign in with email + password only (decision, §13).

**Demo mode.** `AUTH_MODE=demo` (development only; the server refuses to start with it in production) restores the old preview: everyone is the sample applicant Jane or the "Demo administrator", with a User/Admin switch. Without `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY`, development falls back to demo automatically.

---

## 6. Database, RLS and migrations

**Which database.** Supabase when `SUPABASE_DB_URL` is set, otherwise Replit Postgres (`DATABASE_URL`). Supabase connections **verify TLS** against the pinned root CA.

**Tables** (all in `public`):

| Table | Holds |
|---|---|
| `demo_profiles` | Users (sample profiles + signed-up applicants, `auth_user_id` links to Supabase Auth) |
| `demo_applications`, `demo_application_events` | Applications and their status history (**append-only**) |
| `demo_requests` | Deposit / withdrawal requests (method, copy of the method, answers, proof file, balance paid from) |
| `demo_payment_methods` | Deposit and withdrawal methods (Payment Gateway) |
| `demo_ledger` | Every money movement, signed cents (**append-only**) |
| `demo_audit` | Audit trail of every change (**append-only**) |
| `demo_notifications` | In-app notifications + email outbox state (`emailed_at`, `email_attempts`, `email_claimed_until`) |
| `demo_milestones`, `demo_files`, `demo_kyc_documents`, `demo_settings` | Milestones, uploaded file metadata, identity documents, platform freeze |
| `demo_admin_profiles` | Administrators' own details (photo); id `adm-<auth user id>`, or `adm-demo` in demo mode |
| `user_roles` (Supabase only) | Elevated roles linked to `auth.users` |
| `app_migrations` (Supabase only), `drizzle.__drizzle_migrations` | Migration bookkeeping |

**Row Level Security** (verified live on 2026-10-29):
- RLS is **on for every table**: from the schema (`.enableRLS()`), the migrations, and the dashboard's `ensure_rls` trigger.
- The only policies are `app_api_all`, which let the API's role through. Nothing else matches, so `anon` and `authenticated` get nothing.
- `anon` / `authenticated` hold **no grants** on app tables (default privileges keep that true for new tables). Supabase's public Data API answers "permission denied".
- The API connects as **`app_api`**:
  - no BYPASSRLS, no DDL, no `auth` schema access, no TRUNCATE
  - read/write only on the `demo_*` tables, through its policy
  - the append-only triggers still apply to it
- Migrations and seeding run as the owner `postgres` via `SUPABASE_ADMIN_DB_URL`.

**Migrations** (versioned, each applied once):

| File | What |
|---|---|
| `lib/db/migrations/0000_baseline.sql` | All 11 app tables with RLS |
| `lib/db/migrations/0001_notification_email_lease.sql` | `demo_notifications.email_claimed_until` |
| `lib/db/migrations/0002_append_only_triggers.sql` | Triggers refusing UPDATE/DELETE on `demo_audit`, `demo_ledger`, `demo_application_events` |
| `lib/db/migrations/0003_notification_templates.sql` | `demo_notifications.email_kind`, `email_data`, `in_app` |
| `lib/db/migrations/0004_withdrawal_limits.sql` | Global (`demo_settings`) and per-user (`demo_profiles`) withdrawal limits |
| `lib/db/migrations/0005_admin_profiles.sql` | `demo_admin_profiles` (admins' own photo) |
| `lib/db/migrations/0006_matchmaking.sql` | `demo_profiles.matchmaking` (the applicant's matchmaking answers; unused since Phase 11) |
| `lib/db/migrations/0008_eligible_amounts.sql` | `demo_settings.tier1/2/3_eligible_cents`; `demo_profiles.eligible_custom`, `eligible_cents` (eligible amount per tier and per user; unused since 8.2, kept for 9.4) |
| `lib/db/migrations/0010_fees_and_card_types.sql` | `demo_payment_methods.fee_mode`, `fee_value`; `demo_requests.fee_cents`; `demo_settings.card_types` (no new tables, so no Supabase migration) |
| `lib/db/migrations/0009_payment_methods.sql` | `demo_payment_methods`; `demo_requests.source`, `method_id`, `method_snapshot`, `field_values`, `proof_file_id` (old withdrawals backfilled to `grant`); `demo_profiles.withdrawal_sources` |
| `lib/db/migrations/0011_grant_plans.sql` | `demo_industries` (seeded with 40), `demo_grant_plans`; `demo_profiles.industry_id`; `demo_applications.plan_id`, `plan_snapshot`, `answers`, `fee_cents` |
| `lib/db/migrations/0012_tier_rules.sql` | `demo_tier_requests`; `demo_settings.tier_rules` (copies the platform-wide withdrawal limits into every tier; those columns stay, unused) |
| `lib/db/migrations/0013_branding.sql` | `demo_settings.branding` (name, colour, logo) |
| `lib/db/migrations/0014_grant_award_range.sql` | `demo_grant_plans.amount_mode`, `max_amount_cents` (range plans; `amount_cents` is then the minimum); `demo_applications.requested_cents` |
| `lib/db/migrations/0015_card_payments.sql` | `demo_payment_cards` (saved cards: sealed number and CVV, HMAC number hash, status), `demo_reported_cards`; `demo_payment_methods.method_type`; `demo_requests.card_id` |
| `lib/db/migrations/0017_mail.sql` | `demo_mail_mailboxes`, `demo_mail_threads`, `demo_mail_messages`, `demo_mail_files`, `demo_mail_inbound` (Phase 14, `email.md`) |
| `lib/db/migrations/0016_card_auto_active.sql` | `demo_payment_cards.status` default `Active`; existing `Pending` / `Verified` cards become `Active` |
| `lib/db/migrations/0018_card_review.sql` | `demo_payment_cards.status` default `Pending` again (new cards wait for review; existing `Active` cards stay active) |
| `lib/db/migrations/0019_email_templates.sql` | `demo_settings.email_templates` (Phase 16) |
| `lib/db/migrations/0007_email_settings.sql` | `demo_settings.email_config`, `email_secrets`, `email_hook_seen_at`, `email_hook_result`; `demo_notifications.email_last_error` |
| `lib/db/supabase/migrations/0001_user_roles.sql` | `user_roles` (Supabase only) |
| `lib/db/supabase/migrations/0002_app_api_role.sql` | `app_api` role, grants, `app_api_all` policies, revoked Data API grants |
| `lib/db/supabase/migrations/0003_admin_profiles.sql` | `app_api_all` policy for `demo_admin_profiles`; no Data API grants |
| `lib/db/supabase/migrations/0004_payment_methods.sql` | `app_api_all` policy for `demo_payment_methods`; no Data API grants |
| `lib/db/supabase/migrations/0005_grant_plans.sql` | `app_api_all` policies for `demo_industries` and `demo_grant_plans`; no Data API grants |
| `lib/db/supabase/migrations/0006_tier_requests.sql` | `app_api_all` policy for `demo_tier_requests`; no Data API grants |
| `lib/db/supabase/migrations/0008_mail.sql` | `app_api_all` policies for the five mail tables; no Data API grants |
| `lib/db/supabase/migrations/0007_card_payments.sql` | `app_api_all` policies for `demo_payment_cards` and `demo_reported_cards`; no Data API grants |

Changing the schema: edit `lib/db/src/schema` → `pnpm --filter @workspace/db run generate` → review the new SQL → `pnpm --filter @workspace/scripts run db:migrate`. A new table also needs an `app_api_all` policy in a new Supabase migration. Both existing databases were "baselined" once on 2026-10-29 (`db:migrate -- --baseline`), because they had been built with `drizzle-kit push`.

---

## 7. Email

All email goes through **Resend** (`lib/email.ts`). Email is off until there's an API key and a sender address.

**Full email documentation, including the planned admin Mail box and new email settings: [`email.md`](../email.md).**

**Admin → Settings → Email** (`lib/emailSettings.ts`, `components/email-settings.tsx`, Phase 7.1) is where it's set up, with no SSH or restart:
- **Resend API key** and **Send Email Hook secret**: write-only. Each is encrypted (AES-256-GCM, field-bound) with a master key that never goes into the database before it's stored in `demo_settings.email_secrets`; the browser only ever gets a hint like `re_••••abcd`. The master key is `SETTINGS_ENCRYPTION_KEY` when set, otherwise a key file the API creates itself on first start (`settings.key` next to `UPLOAD_DIR`, mode 600; on the VPS `/var/lib/futurenestfund/settings.key`, not in the nightly backup; `SETTINGS_KEY_FILE` overrides the place), so the admin can save the Resend key with nothing done on the server (2026-11-01). Losing the key file means entering the secrets again.
- **Sender name and address, reply-to, support address, signature** (plain text, up to 600 characters / 10 lines, added to every email; the support address goes in every footer and the Help Centre, via `GET /api/auth/config`).
- **Precedence:** a value saved in Settings wins over `RESEND_API_KEY` / `EMAIL_FROM` / `EMAIL_REPLY_TO` / `SUPPORT_EMAIL` / `SEND_EMAIL_HOOK_SECRET`; removing it falls back to the environment. The page shows where each value comes from. Saving applies at once; other processes re-read every minute.
- **Health checks:** Resend accepts the key (sending-only keys recognised); the sender's domain is on the account and verified, with its DNS records; `APP_URL` set; when Supabase last called the hook and how it ended; outbox: waiting, retrying, gave up in 7 days, last error (`demo_notifications.email_last_error`). **Send test email** to any address.
- Every change is audited without the secret values.

**Supabase sign-in emails:** the **Send Email Hook** at `POST /api/hooks/supabase/send-email` (`lib/sendEmailHook.ts`).
- **Signature check:** Standard Webhooks (HMAC-SHA256 over `id.timestamp.body` with the `v1,whsec_…` secret), a 5-minute timestamp window, constant-time comparison.
- **Retries:** a replayed id is answered without resending; Resend idempotency keys stop duplicates.
- **Errors:** Resend failures answer 503 (retryable) or 500; unknown email types answer 400.
- **Emails covered:**
  - confirm sign-up, reset password, magic link, invite
  - email change: both addresses. Supabase's fields are reversed here, so the **current** address gets `token_hash_new`.
  - re-authentication and sign-in codes
  - security notices: password / email / phone changed, sign-in method linked / removed, MFA added / removed. The email-changed notice goes to the **old** address.
- **Links:** they point to `<APP_URL>/auth/confirm` (the Supabase verify URL is the fallback without `APP_URL`).

**Notification emails** (`lib/notificationMailer.ts`) work as an **outbox**.
- `notifyUser()` writes the row inside the business transaction. A worker (every 15 s) claims due rows in one short statement (`SKIP LOCKED` + a 2-minute lease) and sends them **outside** any transaction, so a rolled-back action never emails.
- Up to 5 tries within 24 h; permanent refusals aren't retried.
- Only signed-up users with email notifications on get email; the sample profiles never do.
- Applicants turn this on or off in Settings → Account (`PATCH /api/applicant/preferences`, audited).

**Templates** (`lib/emailTemplates.ts`): one branded HTML layout plus a plain-text version for every email. Every value is HTML-escaped. **Since Phase 16** the words come from Admin → Settings → Email templates (`lib/emailTemplateCatalog.ts` defaults, `lib/emailTemplateSettings.ts`, `demo_settings.email_templates`), and the header is the Branding logo (PNG at the public `/api/branding/email-logo.png`) when a logo and `APP_URL` are set, else the name.

---

## 8. Security controls

| Control | Where |
|---|---|
| Token verification (signature, issuer, audience, expiry, asymmetric algorithms only) | `api-server/src/lib/tokens.ts` |
| Live session / ban / role check (≤ 60 s) and 503 on Supabase outage | `api-server/src/lib/auth.ts` |
| Default-deny routing: 401 without a sign-in, 403 in the wrong workspace | `api-server/src/routes/index.ts` |
| GET-only HttpOnly SameSite=Strict cookie (no CSRF) | `auth.ts`, `routes/auth.ts` |
| Open-redirect guard for `?next=` (refuses `//`, `\`, control characters, absolute URLs) | `grant-platform/src/lib/safe-next.ts` |
| Data isolation: every applicant query scoped to the signed-in profile | `currentUserId()` throughout |
| RLS + least-privilege `app_api` role + revoked Data API grants | §6 |
| Verified database TLS (pinned CA) | `lib/db/src/connection.ts` |
| Append-only audit / ledger / history (database triggers) | migration 0002 |
| Rate limits: per IP 600/min, per-account writes 60/min, uploads 20/10 min, email hook 120/min → 429 + Retry-After. Counted in memory (one server), or shared through Redis with `RATE_LIMIT_REDIS_URL` (9.2: one atomic Lua step per request; if Redis is down, memory counts for that request and one warning a minute, never a refusal) | `api-server/src/lib/rateLimit.ts`, `redisClient.ts` |
| API headers: `Content-Security-Policy: default-src 'none'; frame-ancestors 'none'`, `X-Frame-Options: DENY`, nosniff, `Cross-Origin-Resource-Policy: same-origin`, Permissions-Policy, Referrer-Policy, HSTS in production; JSON bodies ≤ 100 kB | `api-server/src/app.ts` |
| Web app Content-Security-Policy (production build): scripts only from the site; network only to the site and `*.supabase.co` | `grant-platform/vite.config.ts` |
| Upload checks (real type from the bytes, re-encoded images, PDF/DOCX structure checks, size and count caps, owner-only download, sandbox CSP) | `api-server/src/lib/uploads.ts` |
| Virus scanning of uploads through ClamAV (clamd INSTREAM), fail closed, off until `CLAMAV_SOCKET` is set | `api-server/src/lib/virusScan.ts` |
| Email: signed webhook, HTML escaping, enumeration-safe sign-up and reset screens | §7 |
| Password changes and resets end other sessions | `security.tsx`, `auth.tsx` |
| CSV export neutralises spreadsheet formulas | `adminOps.ts` |
| Tier limits checked on the server under the profile row lock (the browser no longer pre-checks withdrawals); one pending upgrade request per user (unique index); approving refused if the user's tier changed since | `tiers.ts`, `demoWorkspace.ts`, `cards.ts`, migration 0012 |
| Branding is public on purpose (name, colour, logo only; the sign-in pages need it); the name is stripped of control characters and `<>` and escaped in emails; the colour must be `#RRGGBB`; logo links are fetched once over https with private / internal addresses refused, then re-encoded and stored | `branding.ts`, `remoteImage.ts` |
| "Sign in as user": the `X-Act-As` header (or, for GET only, the `gp_act_as` cookie, HttpOnly, SameSite=Strict, scoped to `/api/applicant` so it never reaches admin routes) is honoured only for a live `admin` / `root` sign-in; anyone else gets 403, an unknown user 404. The request then runs as that applicant (applicant routes only) inside an AsyncLocalStorage context, so audit / ledger / history rows name the admin; non-GET requests are also logged | `lib/auth.ts` (`applyActAs`), `lib/actingAs.ts`, `routes/auth.ts` |
| Error monitoring: a random request id on every response and log line; 500s show only a short reference; browser crashes reported to `/api/client-errors` (no sign-in, 20/min per IP, 1 kB message / 8 kB stack caps); optional Sentry forwarding via the envelope API with no user, cookies, headers, IP or query strings, and emails / long numbers / tokens scrubbed | `api-server/src/lib/monitoring.ts`, `grant-platform/src/lib/monitoring.ts` |

Known limits:
- Rate limits are per process unless `RATE_LIMIT_REDIS_URL` is set (not on the VPS: one server).
- Uploads live on the VPS's own disk (`/var/lib/futurenestfund/uploads`): survives deploys, backed up nightly, but only on that one server.
- PDF/DOCX checks are structural; virus scanning only runs once ClamAV is installed on the server (DEPLOY step 11).
- The minimum password length is 6 until changed in the dashboard.
- Crash reports are unauthenticated (they must work on the sign-in page), so anyone can write rate-limited entries to the log. Page paths in reports can include internal record ids (e.g. `usr-…`), never names or emails.

---

## 9. Configuration (every environment variable)

Put these in **Replit Secrets** (development) and the **VPS environment** (production). Values for the secret ones are in `secrets.local.md`.

### API server (`artifacts/api-server`)

| Variable | Required | Value / format | Notes |
|---|---|---|---|
| `NODE_ENV` | prod | `production` | Enables HSTS and secure cookies; forbids demo mode |
| `PORT` | yes | `8080` | VPS: `3200` |
| `HOST` | VPS | `127.0.0.1` | Listen address. Unset: every interface (Replit). On the VPS only nginx should reach the API |
| `SUPABASE_URL` | yes (prod) | `https://fybslfcepjnswcnoewgi.supabase.co` | Token verification, live session check |
| `SUPABASE_PUBLISHABLE_KEY` | yes (prod) | `sb_publishable_nDwJ…` (see §4) | Public; handed to the browser |
| `SUPABASE_DB_URL` | yes (prod) | `postgresql://app_api.fybslfcepjnswcnoewgi:<APP_DB_PASSWORD>@aws-1-eu-central-1.pooler.supabase.com:5432/postgres` | **Secret.** The API's `app_api` connection. Unset → Replit Postgres. |
| `DATABASE_URL` | dev | Replit Postgres (set by Replit) | Fallback database |
| `AUTH_MODE` | no | `demo` or `supabase` | `demo` only in development |
| `SETTINGS_ENCRYPTION_KEY` | no | 32 random bytes, base64 (`openssl rand -base64 32`) | **Secret.** Optional master key for the email secrets saved in Admin Settings. Unset: the API creates and uses its own key file (see `SETTINGS_KEY_FILE`) |
| `SETTINGS_KEY_FILE` | no | default `settings.key` next to `UPLOAD_DIR` (VPS: `/var/lib/futurenestfund/settings.key`) | Where the API keeps its self-created master key (mode 600). Losing it means entering the email secrets again |
| `RESEND_API_KEY` | optional | from Resend | **Secret.** Fallback; Admin Settings → Email wins |
| `EMAIL_FROM` | optional | `Future Nest Fund <no-reply@mail.futurenestfund.org>` | Fallback; domain verified in Resend |
| `EMAIL_REPLY_TO`, `SUPPORT_EMAIL` | optional | addresses | Fallbacks for the reply-to and support address |
| `APP_URL` | for email | public web address: `https://access.futurenestfund.org` | Email links and notification buttons |
| `SEND_EMAIL_HOOK_SECRET` | optional | `v1,whsec_…` from Supabase | **Secret.** Fallback; Admin Settings → Email wins |
| `TRUST_PROXY` | VPS | `1` | Number of proxies in front (nginx), for real client IPs and `req.secure` |
| `UPLOAD_DIR` | no | default `artifacts/api-server/uploads/`; VPS: `/var/lib/futurenestfund/uploads` | Must be persistent disk |
| `RATE_LIMIT_IP_PER_MIN`, `RATE_LIMIT_WRITES_PER_MIN`, `RATE_LIMIT_UPLOADS_PER_10MIN`, `RATE_LIMIT_HOOK_PER_MIN`, `RATE_LIMIT_CLIENT_ERRORS_PER_MIN` | no | defaults 600 / 60 / 20 / 120 / 20 | |
| `RATE_LIMIT_REDIS_URL` | no | `redis://:<password>@127.0.0.1:6379[/db]` or `rediss://…` | **Secret** (has the Redis password). Shares the rate-limit counts between API servers (9.2, DEPLOY step 12). Unset: counted in memory |
| `RATE_LIMIT_REDIS_PREFIX`, `RATE_LIMIT_REDIS_TIMEOUT_MS` | no | defaults `fnf:rl:` / `250` | Key prefix; how long a request waits for Redis before counting in memory |
| `SENTRY_DSN` | no | e.g. `https://<key>@o<org>.ingest.de.sentry.io/<project>` (EU region), or a GlitchTip DSN | **Secret-ish** (lets anyone send events). Unset → errors go to the log only |
| `SENTRY_ENVIRONMENT` | no | default `NODE_ENV` | e.g. `production`, `staging` |
| `APP_RELEASE` | no | e.g. the git commit | Tags each error report with the release |
| `CLAMAV_SOCKET` | no | `/var/run/clamav/clamd.ctl` | Turns on virus scanning of uploads (clamd's local socket) |
| `CLAMAV_HOST`, `CLAMAV_PORT` | no | e.g. `127.0.0.1`, `3310` | clamd over TCP instead of a socket |
| `CLAMAV_FAIL_OPEN` | no | `1` | Accept uploads unscanned while clamd is down (default: refuse with 503) |
| `CLAMAV_TIMEOUT_MS` | no | default `30000` | |
| `LOG_LEVEL` | no | default `info` | |
| `RESEND_API_URL` | tests only | | Points email at the local stand-in |

### Scripts (`scripts/`) and admin tasks

| Variable | Used by | Notes |
|---|---|---|
| `SUPABASE_ADMIN_DB_URL` | `db:migrate`, `seed:admin`, `db:app-role` | **Secret.** `postgres` owner pooler URL; keep it off the running app |
| `SUPABASE_SECRET_KEY` | `seed:admin`, tests | **Secret**, full project admin |
| `ADMIN_SEED_EMAIL`, `ADMIN_SEED_PASSWORD` | `seed:admin` | `admin@futurenestfund.org` / see secrets file |
| `APP_DB_PASSWORD` | `db:app-role` | **Secret**, ≥ 24 characters |

### Web app (`artifacts/grant-platform`)
No secrets. `PORT` and `BASE_PATH` for Vite; everything else comes from `GET /api/auth/config` at runtime.

---

## 10. Commands

| Command | What it does |
|---|---|
| `pnpm run typecheck` | Type-check every package |
| `pnpm test` | Vitest unit tests (187; one more runs against a real Redis with `TEST_REDIS_URL`) |
| `pnpm --filter @workspace/api-spec run codegen` | Regenerate API hooks / validators after editing `openapi.yaml` |
| `pnpm --filter @workspace/db run generate` | Write a new migration from schema changes |
| `pnpm --filter @workspace/scripts run db:migrate` | Apply pending migrations (`-- --baseline` once for a database built with push) |
| `pnpm --filter @workspace/scripts run db:app-role` | Set the `app_api` password from `APP_DB_PASSWORD` |
| `pnpm --filter @workspace/scripts run seed:admin` | Create / repair the admin (idempotent; `-- --reset-password` to reset it) |
| `pnpm --filter @workspace/api-server run build` / `start` | Build / run the API (`dist/index.mjs`) |
| `pnpm --filter @workspace/grant-platform run build` | Production web build (with CSP) |

On Replit, restart the existing workflows instead of starting extra servers.

---

## 11. Testing

**Committed:** `pnpm test`, 187 Vitest tests (+1 with `TEST_REDIS_URL`).
- Email templates (`emailTemplateCatalog.test.ts`, 8): every default valid, placeholders filled once, unknown / empty / too long refused, saved text used with values escaped and the sign-in link kept, deposit and withdrawal separate, drafts not saved, logo only with `APP_URL`.
- Sign in as user (`actAs.test.ts`, on the real `authenticate` middleware in Supabase mode): admin and root may act as an existing user, an applicant is refused (403), an unknown user is 404, the cookie works for reads only, without the header nothing changes, concurrent requests keep their own actor (7).
- Branding: colour parsing, the readable text colours for any brand colour (4.5:1 on the colour, on white and on the admin's black), the branded email.
- Tier rules (9.4): stored rules and the fallback to the old platform-wide limits, saving and refusals, upgrade forms, cards per tier, the next tier, custom limits over the tier's, top-up wording, the physical-without-virtual warning; the three tier emails.
- Token verification: valid, expired, other project, wrong audience, anonymous, forged key, tampered payload, `alg: none`, HS256 algorithm confusion, key server down/timeout → 503.
- Standard Webhooks signatures.
- Email link mapping (including the reversed email-change fields) and HTML escaping.
- Rate limiter: windows, per account / per IP, limiters kept apart, two servers sharing one store, fallback to memory with one warning a minute; the Redis protocol, URL parsing (password never shown), against a Redis stand-in (password, database, shared atomic counts, no answer → gives up in 100 ms and doesn't wait while reconnecting, cut connection, closed port) and, with `TEST_REDIS_URL`, a real Redis.
- `safeNext`.
- Error wording.
- Grant plans: what a plan may contain (names, award, fee never above the award, 30 fields / 10 files, industry id), the initials placeholder, file fields only on plans, answers skip file fields.
- Error monitoring: scrubbing (emails, tokens, secrets, long numbers), DSN and stack parsing, the exact fields sent to Sentry, the React component stack.
- Email settings: secret encryption (round trip, tampering, wrong field or master key; the self-created key file: made once with mode 600, never overwritten, broken or unwritable file reported), signature and support address escaped in every template, From parsing.
- Payment methods: what a method may contain (names, amounts, fixed amounts, fields, proof), amount rules, answers per field type; logo links (https only, private / loopback / mapped addresses refused before connecting); money emails with method, balance and approval note.
- Virus scanning: off without settings, chunked INSTREAM, the EICAR test string refused with its signature, fail closed / fail open, scanner errors and timeouts, status for Settings.

**Local browser / end-to-end suites** (git-ignored `.unlazy/`, see `.unlazy/README.md`). They drive headless Chromium against a test copy of the API.

| Suite | Checks |
|---|---|
| `phase4-auth` | API auth: 401 / 403, bad tokens, profile creation, isolation, revoked sessions, demotion, bans, email follow, headers (16) |
| `phase4-ui` | Sign-in UI desktop + phone: redirects, validation, admin/applicant routing, sign-out, cookie rules, confirm / reset links, used and garbage links (14 + 3) |
| `phase4-security` | Settings security: preference API, switch, password change ends other sessions, sign out others / everywhere, 44 px targets (7 + 1) |
| `phase4-email` | Hook signatures, every email type, escaping, replay, Resend failures, notification outbox (11) |
| `phase1-*`, `phase2-*`, `phase3-*`, `smoke` | Everything built in Phases 0–3 (175 checks, demo mode) |
| `phase5-*` | Admin operations from Phase 5: withdrawals, limits, audit log, users directory, debits, cards, photos |
| `phase6-cards` (+ `-ui`) | Applicant card controls (7 + 6 + 6). (`phase6-matchmaking` was removed with matchmaking in Phase 11.) |
| `phase11-plans`, `phase11-ui` | Industries (40, A–Z, add / rename / duplicates / remove), plans (checks, initials, recommended first, switched off hidden, delete rules), applying (required answers and files, file types, unknown files, nothing charged, snapshot kept), decline / withdraw never charged, changes requested → edit and resubmit (replace one file, keep another), approval (award + fee, −$2.00, ledger, notification), % fee, below-$0 rules, the next deposit covering it (17); Settings → Industries, plan builder with file field and logo, industry setup card, apply → summary → submit, resubmit, approval panel, dashboard −$2.00, Transactions, switch off (9 + 9). Older suites apply through a plan with `.unlazy/plans-helper.mjs` |
| `phase6-monitoring` (+ `-ui`) | Request ids, 500 references, server and browser errors in the log and in a mock Sentry (envelope shape, nothing personal, scrubbing), signed-out reports, rate limit; test button, uncaught error, rejection, render crash screen (8; 4 + 4) |
| `phase7-email` (+ `-ui`) | Email settings: validation, secrets never returned / stored plain / logged / audited, precedence, every health state (pending or missing domain, sending-only or refused key, hook calls, outbox failures, undecryptable secret), test email, removal (11; 9 + 9) |
| `phase10-methods`, `phase10-ui` | Payment Gateway: methods, logos (upload and link), requests through a method (amounts, fields, proof, no orphan files), copies kept, queue details, approval note, withdrawal sources, limits on top, concurrency (18); admin menu, method form, applicant deposit / withdrawal, queue, inspector (11 + 11). Older suites place requests through a plain test method (`.unlazy/methods.mjs`) |
| `phase93-fees`, `phase93-cards`, `phase93-ui` | Fees on methods, holds, approval, decline, deposit net, placed requests keep their fee, concurrency (8); card types, buying, one per kind, can't afford, free cards, admin issue / free of charge, old cards, top-ups both sides, freezes, concurrency (12); method fee, applicant fee summary, queue, Settings → Cards, buy, top-ups, issue dialog, dashboard (8 + 8) |
| `phase9-cards`, `phase9-cards-ui` | Card Requests queue: tabs, order, decline with reason, ask again, activate, frozen account, concurrent decisions (9); dashboard KPI and list, menu badge, applicant view (6 + 6) |
| `phase92-redis` | Two real API servers on one Redis (`REDIS_SERVER=` path to `redis-server`): status in Settings, password never shown, one shared limit, Retry-After, key names and expiry, a burst of 40 at once lets exactly the limit through, Redis killed (still answered, quickly, limited per server, status, one warning), Redis back (reconnects) (13) |
| `phase94-tiers`, `phase94-ui` | Settings (old limits copied to every tier, cents, refusals, audit, warning), withdrawals over the tier limit (message, upgradeTier, nothing stored, bell + email once a day, none without a form or with custom limits), queue flag, card locks, physical needs virtual (users and admins), top-up limits, the upgrade form (required files, refused forms leave no files, two at once → one), queue, decline, approve, tier changed meanwhile (16); Settings → Tiers, inspector, refused withdrawal with Upgrade button, card shop, Your tier, Tier Upgrades approve (9 + 9). `phase5-limits(-ui)`, `phase10-methods` and `phase93-cards` were updated for tier limits and the virtual-first rule |
| `phase-award-range`, `phase-award-range-ui` | Range plans: admin rules (max above min, charge vs minimum), switching fixed ↔ range, applying (amount required, checked, % charge on it), a fixed plan unchanged, resubmitting with a new amount within the range as it was, approving less (balances, ledger, notification), approving without an amount (7); editor, cards, amount field, summary, resubmit, Approve dialog, applicant detail on desktop and phone (4 + 4) |
| `phase-branding` | Branding API (defaults, save, refusals, audit, logo upload / link / remove, public logo) and browser on desktop + phone: live preview, save, another open screen following within 15 s, unsaved changes discarded, reload remembers, logo in menu and tab (4; 7 + 7) |
| `phase15-sign-in-as` | Sign in as user in the browser (demo mode; API on :8099, Vite on :8097, `phase15-proxy.mjs` on :8098, headless Chromium on :9222): button, new tab, banner and user named, `act_as` removed from the address bar, user workspace with that user's data, tab title, reload keeps it, admin tab unchanged, password and sessions hidden, Exit closes the tab, admin still signed in, no page errors (14) |
| `phase6-mobile` | Phone audit at 390 px of every page, menu, panel, main dialogs and the sign-in pages: zoom-out, overflow, boxes sticking out, 44 px targets, bell / menu / search reachable; full-page screenshots with `SHOTS=` (35). Sign-in pages need `AUTH_WEB`: a proxy to a signed-out Supabase-mode API |

Full run on 2026-10-29: all green on the dev frontend, on the **production build with its CSP**, and **on Supabase as `app_api`**.

Latest run (2026-11-01, after Phase 7 and 6.6, demo mode): typecheck clean, `pnpm test` 80/80, every suite touched by Phase 7 and 6.6 green, including the new `phase6-virus` (6/6, against `.unlazy/mock-clamd.mjs`) and the phone audit `phase6-mobile` (39/39, 0 problems); counts per step in `work.md`. Before that (2026-10-31, after 6.4): `pnpm test` 67/67, every API suite from Phases 3, 5 and 6 and every browser suite from Phases 1–6 green (counts in `work.md` §12). `phase4-ui` and `phase4-security` weren't re-run: they need the Supabase secret key and create throwaway users.

---

## 12. Deployment and go-live checklist

**Supabase dashboard**
- [x] Authentication → URL Configuration: **Site URL** `https://access.futurenestfund.org/`, **Redirect URLs** `https://access.futurenestfund.org/**` (2026-10-31). Add the Replit dev URL only if you test sign-in there.
- [ ] Authentication → Policies (passwords): **minimum length 8** (today 6).
- [ ] Authentication → Hooks → **Send Email** → HTTPS → the URL shown in Admin → Settings → Email; generate the secret and save it there as Hook secret.

**Resend**
- [ ] Add and verify the sending domain (e.g. `futurenestfund.org`, using the DNS records Resend lists); create an API key.

**Secrets (Replit and VPS)**
- [x] VPS: `/etc/futurenestfund/api.env` (`app_api` URL, Supabase URL and keys, `APP_URL`, `TRUST_PROXY=1`, `NODE_ENV=production`) and `migrate.env` (`SUPABASE_ADMIN_DB_URL`), 2026-10-31.
- [ ] Step 10: the Resend key, sender and hook secret go in Admin → Settings → Email (no server change needed since 2026-11-01: the API creates its own encryption key file).
- [x] App migration **0007** (email settings) applied on Supabase by `deploy.sh` at `a82a158` (2026-11-01).
- [ ] Replit Secrets: optional, only for real sign-in on the Replit preview.

**Rotate (pasted in chat on 2026-10-28 and 2026-10-31; never in git, a precaution)**
- [ ] Delete the GitHub personal access token (unused; the server uses its read-only deploy key).
- [ ] `postgres` database password (Supabase → Database settings), then update `SUPABASE_ADMIN_DB_URL` in `secrets.local.md` and `/etc/futurenestfund/migrate.env`.
- [ ] `app_api` database password, then update `SUPABASE_DB_URL` in `api.env` and restart the API.
- [ ] Secret key (Supabase → API keys), then update `SUPABASE_SECRET_KEY` in `api.env` and restart.
- [ ] Admin password (change it in the app's Settings, or set `ADMIN_SEED_PASSWORD` and run `seed:admin -- --reset-password`).

**VPS** (follow [`docs/DEPLOY.md`](DEPLOY.md); address `https://access.futurenestfund.org`, since `futurenestfund.org` is the WordPress site)
- [x] Cloudflare: `A access → 77.68.98.14`, DNS only; private GitHub repo with a read-only deploy key.
- [x] nginx + Let's Encrypt in front (certificate to 2027-01-29, auto-renewed), API under its own PM2 (user `futurenestfund`, port 3200, 127.0.0.1 only), boot service, uploads in `/var/lib/futurenestfund/uploads`.
- [x] `db:migrate` runs on every `deploy.sh` before the API starts.
- [x] Nightly backups (02:30 UTC, 14 days, `pg_dump` 18.6) and log rotation; first backup checked with `pg_restore --list`.
- [ ] Copy backups off the server now and then.
- [ ] Optional, step 11: ClamAV for upload virus scanning, only with ~1.5 GB of memory free (`free -m`); then `CLAMAV_SOCKET` in `api.env` and the EICAR test.

**Supabase migrations**
- [x] App migrations 0003–0006 (incl. **0005** admin profile photos and **0006** matchmaking answers) and Supabase `0003_admin_profiles` applied by the first `deploy.sh` (2026-10-31).

**Error monitoring (optional)**
- [ ] Create a Sentry project in the **EU (Frankfurt) region**, or run GlitchTip on the VPS; set `SENTRY_DSN` (and `APP_RELEASE` to the deployed commit) on the server.
- [x] Admin Settings → Error monitoring → **Send test errors**: both references in the server log (2026-10-31).
- [x] After go-live: one real sign-up (confirmation email arrived from Supabase's own sender, applicant dashboard loads, 2026-10-31).
- [ ] After step 10: one password reset to an inbox you control; check the response times from the VPS.

---

## 13. Decisions

| Date | Decision |
|---|---|
| 2026-10-15 | Menu = the written spec's 8 items + the reference design's extra items; mobile keeps an in-app bottom tab bar |
| 2026-10-21 | Admin design follows the written admin spec; application review lives inside Users |
| 2026-10-28 | Dedicated Supabase project `futurenestfund` (never the existing GrantFlow Hub project) |
| 2026-10-29 | Keep the EU Supabase region: the production server is an EU VPS |
| 2026-10-29 | **Admins sign in with email + password only (no two-factor)**; step 4.5 dropped |
| 2026-10-29 | Browser test scripts stay in the git-ignored `.unlazy/` folder; unit tests are committed (Vitest) |
| 2026-10-30 | **No two-person (4-eyes) approval**: one finance admin approves or declines each withdrawal; the applicant is notified in-app and by email when they request it and when it's decided |
| 2026-11-04 | **Payment Gateway**: admins create the deposit and withdrawal methods; every request uses one (the plain amount-and-note form is gone). Fields ask the applicant for details; fixed-amount methods offer several amounts; payment proof is set per method. Withdrawals can come from the grant balance, the deposit balance or both, set per user by an admin. The method limits and the withdrawal limits both apply. Approvals take an optional note; declines still need a reason |
| 2026-11-02 | The applicant's level is called **Tier** (1–3) everywhere, on both sides; the **eligible amount** is set by an admin per tier, with an optional custom amount per user; Successful deposit = the deposit balance (approved deposits minus charges) |
| 2026-11-05 | Dashboard cards (8.2): **Account balance** = the deposit balance; **Successful deposit** = lifetime approved deposits at their full amount (a $100 deposit with a $2 fee counts $100) plus admin top-ups; **Grant balance** = awards minus withdrawals from it. The eligible amount is removed; tiers stay and will drive rules in 9.4. The deposit balance is called **account balance** everywhere users see it |
| 2026-11-05 | **Grant plans** (Phase 11) replace the sample grants and matchmaking: each plan has its own application form (fields differ per plan, files included); users apply only through a plan; the same plan can be applied to again, and several at once. Plans stay open until switched off (no deadline) |
| 2026-11-05 | **The application fee is charged only on approval** (never on submit, decline or withdrawal), fixed or a % of the award as the admin decides, and it is **the only charge that can take the account balance below $0**. No withdrawal from a balance at $0 or below; a fee-free withdrawal from a positive grant balance is still allowed |
| 2026-11-05 | **Tier rules (9.4)**: a tier sets withdrawal limits, card top-up limits (per top-up and per 24 h) and which cards a user can buy (e.g. Amex only on Tier 3). **Tier limits replace the platform-wide limits**; a user's custom limits override their tier's. Users move up **one tier at a time** by sending the next tier's admin-made form; **an admin approves**. Over a limit: a message, the bell and an email with an Upgrade button (no browser push). **No physical card without a virtual card**, for users and admins (any virtual card counts; Settings → Tiers warns about a tier that can't meet it). Admins may issue any card type. Identity verification stays separate |
| 2026-11-06 | **Branding**: the admin sets the application's name, one brand colour for both sides (the admin keeps its black menu) and a logo (upload or link); the name replaces "GrantApp" everywhere, emails included; open screens follow within ~15 seconds. Sample-data notices stay |
| 2026-11-05 | **Industries** are admin-managed (40 to start); required at sign-up; plans for the user's industry (and all-industry plans) are recommended, but any plan can be applied to |
| 2026-11-09 | The grant plan's fee is called the **application charge** everywhere people see it; the ledger kind stays `Application fee` in the database and API (shown as "Application charge") |
| 2026-11-17 | On the applicant's Withdrawals page the withdrawal method's fee is called the **processing charge**; deposits, the admin side and the API keep "fee" |
| 2026-11-25 | **No demo wording or sample data on real deployments** (reverses "sample-data notices stay", 2026-11-06): notes such as "Sample data", "Preview with sample grants", "Sample card", "upload sample documents only: this is a demo" are removed (the tier form now says "Upload required documents only."). The API seeds the sample people (Jane, David, Amara) **only in demo mode** (development and tests). The three sample users already in the live database **stay** (the owner's choice); their documents still show as "Sample document" because they have no file. Demo mode stays for development and the test suites, still labelled as a demo there |
| 2026-11-25 | **Saved cards under review again** (reverses 2026-11-20): a new card can't be used until an admin approves it |
| 2026-11-25 | **Admins can sign in as a user** (Phase 15), with their own sign-in in a separate tab, never the user's password. Everything they do there is theirs in the records ("<admin> (signed in as <name>)"); the user still gets the normal notifications and emails |
| 2026-12-11 | **Email templates** (Phase 16): admins edit the words of every email in plain text with placeholders; the layout, logo, details, links and codes stay fixed; deposit and withdrawal emails are separate templates; defaults = the original wording; the Branding logo goes on top of every email |
| 2026-11-17 | **Award ranges**: a grant plan's award is fixed or a minimum–maximum range chosen by the admin; the applicant types the amount; a % application charge is worked out on the amount requested; an admin may approve less (not below the minimum), the charge following; the amount can change on resubmission. Existing plans stay fixed |

---

## 14. History (commits)

| Commit | What |
|---|---|
| `0c05d76` … `7febe95` | Initial app, API client, first platform components |
| `4df02af` | Applicant workspace rebuilt to the reference design (Phase 0) |
| `4f24fd5` | Applications, milestones and notifications on the server (Phase 1) |
| `9befb81` | File uploads, KYC submission, proposal documents, profile photos (Phase 2) |
| `0d8e0eb` | Admin operations: ledger, approval queues, KYC review, application decisions (Phase 3) |
| `32a1acb` | Admin seeded into Supabase (4.1) |
| `ef24406` | App data on Supabase (4.2) |
| `5709c05` | Every API route requires a Supabase sign-in (4.3) |
| `dbed1b2` | Sign-in, sign-up, password reset, sign-out (4.4) |
| `043e1a1` | Email through Resend, incl. Supabase Auth emails (4.6) |
| `90ceb67` | Settings: sign-in & security, email-notification switch (4.7) |
| `330d9c6` | Hardening after review: verified TLS, `app_api` role + RLS policies, migrations, live session checks, `/auth/confirm` links, rate limits, CSP, Vitest |
| `bf2039f` | Withdrawal / deposit emails and notifications; admin notification overrides (5.1) |
| `9a16757` | Global and per-user withdrawal limits (5.2) |
| `579b4cf` | Audit-log viewer with filters and CSV export (5.3) |
| `45e7b5c` | Users directory sorting and pagination (5.4) |
| `057fce1` | Debit adjustments (5.5) |
| `0f64fd4` | Admin card controls (5.6) |
| `349ec5f` | Profile photos: the admin's own, and users' from the inspector (5.7) |
| `92bc2a7` | Rule-based grant matchmaking (6.1) |
| `33ef864` | Applicant card controls; proposal setup card reworded (6.2) |
| `0c1f657` | Phone polish: 44 px tap targets, overflow fixes, search in the phone menu (6.3) |
| `6bca36f` | Error monitoring: request ids, crash reporting, optional Sentry (6.4) |
| `dcc7ba9` | Deployment runbook and `deploy/` files: PM2, nginx, HTTPS, backups (6.5) |
| `e44c98d` … `74350c3` | `server.md` deployment record: steps 1–9 followed on the VPS, live at `access.futurenestfund.org` (6.5) |
| `3b62c4c` | Email settings and health checks in Admin Settings (7.1) |
| `f2891d7` | Admin Settings in sections; 4-Eyes wording removed (7.2) |
| `6f44fba` | Design-system pass: one typeface, tabular amounts, avatars, wording, charts animate once (7.3) |
| `0f339ec` | Admin layout: 64 px header, phone search icon, KPIs, inspector section menu (7.4) |
| `cb909d4` | Admin ledger and decisions as cards on phones (7.5) |
| `02bdf27` | Applicant fixes: grouped menu, category overview, rows, cards, money steps (7.6) |
| `2bf48ad` | Applicant phone: New Application, compact grant cards, folding filters (7.7) |
| `a82a158` | Virus scanning of uploads through ClamAV, off until configured; status in Settings (6.6) |
| `d9f2edc` | The API creates its own encryption key file, so the Resend key can be saved in Admin Settings with no server change |
| `62ec3aa` | Dashboard balance cards; eligible amount per tier and per user; "Level" renamed "Tier" (8.1) |
| `e183fb3` | Payment Gateway: admin-made deposit and withdrawal methods; withdrawals from the grant and/or deposit balance (Phase 10) |
| `4300a48` | Admin queue for physical-card activation requests (9.1) |
| `711ec58` | Fees on payment methods, card types sold for price + fee, card top-ups from the deposit balance (9.3) |
| `3f7ef8a` | Shared rate limits through Redis, optional (9.2) |
| `a5b7ac2`, `c65cf9d`, `5b2d5c9`, `160646a` | `server.md` deployment records for `a82a158`, `d9f2edc`, `62ec3aa`, `dc386f9` |
| `5cf0d8e` | `server.md` deployment record for `1b2a4c0` |
| `bbc026b` | `server.md` deployment record for `f39c238` |
| `5766d1f` | `server.md` deployment record for `a1072f6` |
| `f7436f7` | Dashboard cards: Account balance, Grant balance, Successful deposit; eligible amount removed; "deposit balance" renamed "account balance" (8.2) |
| `010d4b9` | Grant plans, industries and application fees; matchmaking and sample grants removed (Phase 11) |
| `1c4b760` | Branding: admin-set application name, brand colour and logo on both sides and in emails |
| `924fffb` | Tier rules: withdrawal and top-up limits and cards per tier, upgrade forms and the Tier Upgrades queue (9.4) |
| `3612717` | Wording: "application charge" instead of "application fee" |
| `c540a0a` | Wording: "processing charge" instead of "fee" on Withdrawals |
| `da871ec` | Grant plans: award as a fixed amount or a range the applicant chooses (migration 0014) |
| `afb0f64` | Apply page: the application charge note removed |
| `a93e715` | Card payments: saved physical cards for deposits and withdrawals, Admin → Card Payments (Phase 13, migration 0015, Supabase 0007) |
| `c19a631` | Card payments: cards active once saved, "card added" email; admins only approve card deposits and withdrawals (migration 0016) |
| `3ccd6c3` | Card payments: saved cards under review until an admin approves or declines them, with emails at each step (migration 0018) |
| `713229c` | Mail box: Gmail-style admin Mail, domain / DNS / webhook setup, mailboxes, designed signatures; system emails from the system mailbox (Phase 14, migration 0017, Supabase 0008; `email.md`) |
| `fbe19d2` | Email templates the admin can edit; logo on top of every email (Phase 16, migration 0019) |
| `94ad341` | Admin "Sign in as user": open a user's account in a new tab with the admin's own sign-in; actions recorded under the admin (Phase 15, no migration) |
| `dcf0067`, `5e1c1c7`, `480b0a5`, `a2fff87`, `7413c74`, `9ac6f96`, `fe549ce` | `server.md` deployment records for `2ad3f00`, `1c4b760`, `3612717`, `da871ec`, `afb0f64`, `a93e715`, `713229c` |

---

## 15. Open items and next steps

**Phase 16 (email templates, logo on top):** built and tested 2026-12-11 (`work.md` §37), **deployed 2026-12-11 at `fbe19d2`** (migration 0019 applied; a logo is already set in Branding, so emails show it on top). **Needs you:** open Settings → Email templates once as the admin; emails only go out after DEPLOY step 10.

**Live:** `14c1996` (2026-11-25: Phase 15 admin "Sign in as user", `94ad341`; no migration). **Needs you:** try it once on the live site (Admin → Users → a user → **Sign in as user**), since the browser suite runs in demo mode only. Before that `3ccd6c3` (2026-11-25: saved cards under review, no demo wording or sample-data seeding on the live site; migration 0018). Before that `713229c` (Phase 14 Mail box, with `c19a631` cards active once saved; deployed 2026-11-20, migrations 0016, 0017, Supabase 0008). Before that: `a93e715` (Phase 13 card payments; 2026-11-20, migration 0015, Supabase 0007), `afb0f64` (apply page charge note removed; 2026-11-17), `da871ec` (award ranges, migration 0014; and `c540a0a`, withdrawal "processing charge" wording; 2026-11-17), `3612717` ("application charge" wording; 2026-11-09), `1c4b760` (branding; 2026-11-06, migration 0013), `2ad3f00` (9.4 tier rules; 2026-11-06, migration 0012, Supabase 0006), and the 2026-11-05 deploys. Records in `server.md` §10.

**Needs you now (email):** `docs/DEPLOY.md` step 10: full-access Resend key, domain `futurenestfund.org`, DNS records at Cloudflare, Turn on receiving, the support@ mailbox and its signature, round-trip test, Supabase Send Email Hook ([`email.md`](../email.md) §13).

**Needs you now, in the admin area** (nothing below works for applicants until it's set up):
1. **Grant Plans:** create at least one plan (until then applicants see "No grants are open right now").
2. **Payment Gateway:** create and enable at least one Deposit and one Withdrawal method (until then applicants can't place deposit or withdrawal requests).
3. **Settings → Cards:** switch card types on and set their prices (until then "No cards are on sale right now").
4. **Settings → Industries:** check the starting list of 40; add or remove as you like.
5. **Settings → Branding:** set the application name, colour and logo (until then "GrantApp" in navy; the admin side's accents are navy too, no longer lime).
6. **Settings → Tiers:** set each tier's withdrawal and top-up limits and its cards, and save the Tier 2 and Tier 3 upgrade forms (until then every tier has the old platform-wide withdrawal limits and every card, and nobody can ask to move up).

**9.3 choices:** answered 2026-11-06 (`work.md` §17h). The follow-up, **9.5** (any number of cards up to 20; withdrawal fees per tier in a new Settings section), is planned in `work.md` §23 and waits for your go.

**Branding:** built and tested 2026-11-06 (`work.md` §24), committed `1c4b760`, **deployed 2026-11-06** (migration 0013 applied). **Needs you:** set the name, colour and logo in Admin → Settings → Branding.

**9.4 tier rules:** deployed 2026-11-06 at `2ad3f00` (0012 and Supabase 0006 applied). **Needs you** in the admin area: Settings → Tiers (limits, cards per tier, the Tier 2 and Tier 3 upgrade forms; until a form is saved nobody can ask to move up). The server asks for a restart (`server.md` §7).

**Needs you** (unchanged since `a82a158`): the open §12 items: rotate the secrets pasted in chat, email through Resend (step 10 in `docs/DEPLOY.md`), minimum password length 8, off-server backup copies; and the ClamAV memory decision (step 11). Shared-server housekeeping (firewall, fail2ban, 29 package updates) is listed in `server.md` §7.

**Phase 5 (admin controls)**, full plan in `work.md` §11:
- ~~5.1 withdrawal notifications~~ and ~~5.2 withdrawal limits~~: done 2026-10-30
- ~~5.3 audit-log viewer~~: done 2026-10-30
- ~~5.4 users directory sorting and pagination~~: done 2026-10-30
- ~~5.5 debit adjustments~~: done 2026-10-30
- ~~5.6 admin card controls~~: done 2026-10-30
- ~~5.7 profile photos (the admin's own, and users' from the inspector)~~: done 2026-10-30

**Phase 6 (finish and harden)**, full plan in `work.md` §12:
- ~~6.1 grant matchmaking (rule-based)~~: done 2026-10-30
- ~~6.2 card controls for applicants~~: done 2026-10-31
- ~~6.3 mobile polish~~: done 2026-10-31 (every screen audited at 390 px: 44 px tap targets, no overflow, search in the phone menu)
- ~~6.4 error monitoring~~: done 2026-10-31 (own logs with request ids; optional Sentry via `SENTRY_DSN`)
- ~~6.5 deployment~~: done 2026-10-31 (runbook [`docs/DEPLOY.md`](DEPLOY.md) followed end to end; live at https://access.futurenestfund.org; record in [`server.md`](../server.md))
- ~~6.6 virus scanning of uploads~~: code done 2026-11-01 (ClamAV through `CLAMAV_SOCKET`, fail closed, tested with the EICAR string against a stand-in). **Needs you:** install ClamAV on the server (DEPLOY step 11) once there's memory for it (~1–1.2 GB; the server has 1.8 GB for four apps).
- ~~6.7 a Redis-backed rate limiter~~: became 9.2, built 2026-11-05

**Phase 7 (UI overhaul)**, full review and plan in `work.md` §13:
- ~~7.1 email settings and health checks in Admin Settings~~: done 2026-10-31 (since 2026-11-01 the API creates its own encryption key, so keys can be saved there with no server change)
- ~~7.2 Settings in sections · 7.3 design system · 7.4 admin layout · 7.5 admin tables on phones · 7.6 applicant fixes · 7.7 applicant phone~~: done 2026-11-01. Not done as planned: no new shared `Button`/`Card` React components (the shared class tokens stayed the single source), and Grant Search on phones is 38% shorter rather than half.

**Phase 8 (dashboard balances)**, plan in `work.md` §14:
- ~~8.1 balance cards, eligible amount per tier and per user~~: done 2026-11-02, deployed at `62ec3aa`.
- ~~8.2 balance cards rework~~: built and tested 2026-11-05 (`work.md` §19), deployed at `1b2a4c0`. No migration. "Deposit balance" is called "Account balance" everywhere users see it (the API and database keep the key `deposit`)

**Phase 9 (remaining backlog)**, plan in `work.md` §15:
- ~~9.1 admin queue for card activation requests~~: done 2026-11-04 (`4300a48`), deployed 2026-11-05
- ~~9.2 shared rate limits (Redis, was 6.7)~~: built and tested 2026-11-05 (`work.md` §18), deployed at `a1072f6`. Only matters with more than one API server, so it stays off on the VPS (DEPLOY step 12 when needed)
- ~~9.3 fees, card types and card purchases~~: built and tested 2026-11-05 (plan and log in `work.md` §17), `711ec58`, deployed 2026-11-05. Its provisional choices were answered on 2026-11-06 (`work.md` §17h): 1–3 kept; any number of cards and per-tier withdrawal fees go into 9.5
- ~~9.4 tier rules~~: built and tested 2026-11-06 (plan, answers and log in `work.md` §22), deployed at `2ad3f00`. Not done: browser push notifications (decided against: on-screen message + bell + email)
- 9.5 any number of cards (up to 20 not cancelled) and **withdrawal fees per tier** (new Settings → Withdrawal fees; empty = the method's own fee): planned in `work.md` §23 (migration now **0020**; 0019 went to email templates, `work.md` §37), **waits for your go**

**Branding** (`work.md` §24): ~~name, colour and logo~~ built, tested and deployed 2026-11-06 (`1c4b760`). Not done: link previews on other sites (WhatsApp, Slack) still read "GrantApp" from the static `index.html`, since they don't run the app

**Phase 11 (grant plans)**, plan and log in `work.md` §20:
- ~~11.1 industries · 11.2 grant plans (admin) · 11.3 applying · 11.4 approval and the fee · 11.5 removing matchmaking and the sample grants~~: built and tested 2026-11-05, committed `010d4b9`, deployed at `f39c238` (0011 and Supabase 0005 applied). **Needs you:** create grant plans in Admin → Grant Plans: until then applicants see "No grants are open right now". Existing users are asked for their industry by a setup card on their dashboard.
- Not tested here: the sign-up form's Industry dropdown end to end (needs Supabase sign-up); `phase4-auth` was updated to apply through a plan but needs the Supabase settings to run.

**Phase 10 (payment gateway)**, plan in `work.md` §16:
- ~~10.1–10.4 methods, admin pages, applicant forms, queues~~: done 2026-11-04 (`e183fb3`), deployed 2026-11-05. Not done as planned: no separate method column in CSV export / search (the ledger reason names the method).

**Phase 13 (card payments)**, built and tested 2026-11-20:
- Customer: **Payment cards** (`/payment-cards`, Money menu): save up to 5 cards (name, number with Luhn check, MM/YY, CVV; live card preview), see each card's status (under review / active / not approved / blocked / expired); a saved card is **under review** until an admin approves it and can't be used until then; the customer gets a **"card added, under review" email**, then a **"card approved"** or **"card not approved"** email with the reason (security notices: sent even with email notifications off, unless an admin forced email off); a declined card can be removed and saved again for a new review; remove one (not while a request uses it). On Add funds / Withdrawals a **Saved card** method shows the card picker and a payment summary (amount, fee, total).
- Admin: **Card Payments** (`/admin/card-payments`; menu badge = cards to review + card deposits and withdrawals waiting). **Card review (2026-11-25):** the Saved cards tab has a **To review** filter and count; the card inspector has **Approve card** and **Decline** (a reason of 5+ characters, shown to the customer); a card waiting for review can't be blocked (decline it), and a card blocked on saving because its number was on the reported list goes back to review when unblocked. Audited. Overview (cards, flags, waiting requests, money charged / paid this month and all time, approval rate, fees, 6-month chart, networks, card methods, latest requests) · Saved cards (filters, search by name or last 4, inspector: block with a reason the customer sees, unblock, add to reported list, requests, same card on other accounts) · Reported cards (add by full number or from a saved card, clear) · Card requests (the Deposit / Withdrawal queues, card requests only). The Deposit and Withdrawal pages show the card on each card request too. Payment Gateway: a new method's type is **Standard** or **Saved card** (fixed once made).
- Rules (`lib/paymentCards.ts`, `lib/cardRules.ts`): number and CVV sealed with the settings master key (AES-256-GCM, field-bound); a keyed HMAC of the number finds the same card on other accounts and on the reported list. **Show card details** is a POST, audited, `no-store`, and the dialog closes after 2 minutes. Flags: blocked, reported, expired / expiring, on another account. A blocked, reported, removed or expired card can't be used for a new request, and its requests can't be approved. A reported number saved later is blocked at once, with a generic message for the customer.
- **Decision (2026-11-20, the owner's):** the CVV is stored (encrypted) and shown to admins. Card industry rules (PCI DSS) forbid storing it; the risk was explained and accepted. The cards are issued at the office, so the app can't match them against its own card records.
- ~~**Decision (2026-11-20, the owner's):** no card check.~~ **Reversed 2026-11-25 (the owner's):** every saved card is under review (`Pending`) until an admin approves it (`Active`) or declines it (`Declined`, with a reason). Pending and declined cards can't be used for requests. Deposits and withdrawals made with a card are still approved one by one. Cards already active before this change stay active.
- Tests: `cardRules.test.ts` (7), the card emails (added / approved / declined) in `emailTemplates.test.ts`, `.unlazy/phase13-card-payments.mjs` 12/12 (incl. review: pending not usable, approve, decline with reason, saving a declined card again, unblock back to review), `.unlazy/phase13-ui.mjs` 9/9 desktop + 9/9 phone (through `proxy.mjs`).
- **Live (card review):** deployed 2026-11-25 at `3ccd6c3` (migration 0018 applied). New cards appear under Admin → Card Payments → Saved cards → To review.
- **To go live:** commit, `deploy.sh` (migration 0016 for the change; 0015 + Supabase 0007 are already live), then create a Saved card deposit and/or withdrawal method in Payment Gateway (Card Payments links to it).

**Phase 14 (Mail box)**, built and tested 2026-11-20, everything in [`email.md`](../email.md) (§13 as built). **To go live:** `deploy.sh` (0016, 0017, Supabase 0008), then `docs/DEPLOY.md` step 10 (full-access Resend key, domain `futurenestfund.org`, DNS records at Cloudflare, receiving, the support@ mailbox and its signature, round-trip test).

**Limits worth knowing:**
- The API can't sign anyone in by itself if Supabase is down; requests answer 503 until it's back.
- Grants, balances and cards are sample data; nothing moves real money.
- A deposit is still a declaration checked by an admin against the proof: no payment processor is connected.
- Uploads live on one server's disk (backed up nightly on that same server) and are virus-scanned only once ClamAV is installed (6.6); rate limits are in memory, fine for one server (shared through Redis when configured, 9.2).
