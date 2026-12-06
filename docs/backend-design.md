# ZidStep backend — system design

Status: design agreed, not built. Last updated 2026-12-06.

## 1. What the system is

ZidStep is a financial operating system for Moroccan entrepreneurs, organised in three tracks: Launch (creating the company), Business (running it) and Enterprise (teams, approvals, reporting). The front end is a single-file HTML app (`index.html`) that currently runs entirely on seeded, simulated data.

The backend turns that prototype into a working proof of concept. It is a thin service that sits between the ZidStep UI and CIH's Banking-as-a-Service (BaaS Pro/TPE) API. ZidStep owns the experience; CIH runs the regulated banking (embedded finance, API-first).

Who it serves:

- **The entrepreneur** using the app: onboarding, balances, invoices, getting paid, cash-flow advice.
- **The hackathon jury**: the pitch's API integration note must label every CIH call as *functional*, *simulated* or *planned*. The backend is what makes the "functional" label honest.

### Goals

- Real calls against the CIH sandbox for onboarding, accounts, invoices, payment webhooks and Copilot data.
- Real OAuth2 client-credentials auth, `Idempotency-Key` on writes, and webhook signature checks.
- A small enough scope to build in roughly 3–4 hours.

### Non-goals

- PostgreSQL, Docker, user login or multi-tenant auth.
- Wiring all 39 BaaS services. The demo maps 10–12 of them.
- A live LLM call for Copilot. Deterministic sentences are safer on stage.

### Anti-goals

- Presenting a simulated call as functional. Every response source is labelled.
- Any secret (client ID, client secret, webhook secret) in code, commits or logs. They live in a gitignored `.env`.

## 2. Features

| Feature | What it does | CIH services | Label |
|---|---|---|---|
| Onboarding | One request runs the KYB, KYC, identity proof, sanctions screening, e-signature and account creation steps, streaming each step's result back | `SubmitKYB` (`/onboarding/kyb`), `SubmitKYC`, `VerifyIdentityProof`, `ScreenSanctions`, `SignAgreement` (`/onboarding/esign`, sandbox OTP `123456`), `CreateAccount` (`/accounts`) | Functional (sandbox) |
| Accounts | Balance and transaction list per account | `GetAccountBalance`, `GetAccountTransactions` | Functional (sandbox) |
| Cards | Issue a virtual card, order a physical card, freeze and unfreeze | `IssueVirtualCard`, `OrderPhysicalCard`, `UpdateCardStatus` | Functional (sandbox) |
| Invoices | Create an e-invoice and its payment link | `CreateInvoice` (`/einvoicing/invoices`), `CreateInvoicePaymentLink` | Functional (sandbox) |
| Payment received | Receive the CIH webhook, verify its signature, mark the invoice paid and push the event to the UI | `CreateWebhookSubscription` + inbound webhook | Functional (sandbox) |
| Copilot | Cash-flow forecast, working capital and sector benchmarks, turned into plain sentences by fixed rules | `GetCashFlowForecast`, `GetWorkingCapital`, `GetSectorBenchmarks` | Functional (sandbox) |
| Financing | Eligibility check and invoice advance request | `CheckFinancingEligibility`, `RequestInvoiceAdvance` | Functional (sandbox), optional if time runs short |
| Freelancer wallet | One wallet flow (wallet-to-merchant payment or dynamic QR), following the gateway's simulation, OTP, confirmation sequence | CIH Wallet API (`/gateway/external/wallets/1.0`) | Planned, shown on mock responses |
| Company creation | Launch-track incorporation following Legal Plus's eight steps (section 5) | None. No CIH API covers incorporation | Partner (Legal Plus), simulated |

## 3. High-level architecture

```
 ┌──────────────────────┐   fetch()    ┌───────────────────────────────┐   HTTPS + OAuth2   ┌──────────────────────────┐
 │  ZidStep UI          │ ───────────▶ │  ZidStep API (FastAPI)        │ ─────────────────▶ │  CIH BaaS Pro/TPE        │
 │  index.html          │              │                               │                    │  sandbox: Prism mock on  │
 │  (static, :4317)     │ ◀─────────── │  routes/  onboarding,         │ ◀───────────────── │  127.0.0.1:4010          │
 │                      │  JSON + SSE  │           accounts, cards,    │                    └──────────────────────────┘
 └──────────────────────┘              │           invoices, copilot,  │      webhook POST            │
                                       │           webhooks, company   │ ◀────────────────────────────┘
                                       │  cih_client.py                │
                                       │  copilot_rules.py             │                    ┌──────────────────────────┐
                                       │  company/ (simulated partner) │ ─── in-process ──▶ │  Simulated incorporation │
                                       │  store (memory or SQLite)     │                    │  partner responses       │
                                       └───────────────────────────────┘                    └──────────────────────────┘
```

Boundaries:

- **UI ↔ ZidStep API**: JSON over HTTP. Long-running flows (onboarding, company creation) and payment events use Server-Sent Events, so the UI can show steps as they complete.
- **ZidStep API ↔ CIH**: only `cih_client.py` talks to CIH. Routes never build CIH requests themselves.
- **CIH ↔ ZidStep API**: inbound webhooks hit `/webhooks/cih` and are rejected unless the signature checks out.
- **Company creation**: an in-process module with the same interface a real partner integration would have, so a real partner can replace it later without touching routes or UI.

## 4. Design

### 4.1 `cih_client.py`

- **Auth**: OAuth2 client credentials. The token is cached in memory and refreshed shortly before its 60-minute expiry, and once on a 401.
- **Idempotency**: every write call sends an `Idempotency-Key` header (UUID v4). The key is stored with the local record, so a retried request reuses the same key instead of creating a duplicate.
- **Base URL**: from `CIH_BASE_URL` (default `http://127.0.0.1:4010` for the Prism mock).
- **Errors**: CIH errors are mapped to one internal error shape `{code, message, cih_status, step}`. Timeouts and 5xx retry once with the same idempotency key; 4xx never retry.
- **Source label**: each response carries `source: "cih-sandbox" | "simulated" | "planned"` so the UI and the pitch can show it.

### 4.2 Endpoints

| Method and path | Calls | Returns |
|---|---|---|
| `POST /onboarding` | KYB, KYC, identity proof, sanctions, e-signature, CreateAccount, in that order | SSE stream: one event per step `{step, status, detail}`, then the new account |
| `GET /accounts` | `GetAccountBalance` per account | Accounts with balances |
| `GET /accounts/{id}/transactions` | `GetAccountTransactions` | Transactions, newest first |
| `POST /cards` / `PATCH /cards/{id}` | `IssueVirtualCard` or `OrderPhysicalCard` / `UpdateCardStatus` | Card |
| `POST /invoices` | `CreateInvoice`, then `CreateInvoicePaymentLink` | Invoice with payment link |
| `GET /invoices` | Local store | Invoices with status |
| `POST /webhooks/cih` | Signature check, then store update | `204`, or `401` on a bad signature |
| `GET /events` | — | SSE stream of payment and status events for the UI |
| `GET /copilot` | Forecast, working capital, benchmarks, then `copilot_rules.py` | `{insights: [sentence], data}` |
| `POST /demo/simulate-payment/{invoice_id}` | Builds and signs a webhook payload like CIH's and posts it to `/webhooks/cih` | `202` |
| `POST /company` and `GET /company/{id}` | Company creation module | Case and step tracker |

The UI's existing "Simulate customer payment" button calls `/demo/simulate-payment`, so the demo exercises the real webhook path, signature check included.

### 4.3 Data model (in memory, optionally SQLite)

- **Business**: `id, legal_name, form (SARL, SARLAU…), ice, rc, if_number, cnss, track`
- **Account**: `id, cih_account_id, business_id, kind (operating, tax_reserve, capital_blocked), currency=MAD`
- **Invoice**: `id, number, client, lines[], total, due_date, status (draft, sent, overdue, paid), cih_invoice_id, payment_link, idempotency_key`
- **Card**: `id, cih_card_id, holder, kind (virtual, physical), status (active, frozen)`
- **WebhookEvent**: `id, type, received_at, signature_ok, payload` (kept for replay and dedupe by event ID)
- **CompanyCase**: `id, business_id, steps[] {name, owner, status, expected_date, documents[]}`

### 4.4 Copilot rules

Deterministic rules over the CIH data. Examples:

- VAT due within 14 days and the tax reserve below the estimate: say how short it is.
- Forecast balance below a payroll date: name the date and the gap.
- Overdue invoices: count, total and oldest age, with an offer to send reminders.

Every sentence links back to the numbers it came from. No generated text.

### 4.5 Configuration and secrets

`.env` (gitignored): `CIH_BASE_URL`, `CIH_CLIENT_ID`, `CIH_CLIENT_SECRET`, `CIH_WEBHOOK_SECRET`, `CORS_ORIGIN=http://localhost:4317`. A committed `.env.example` lists the names with empty values.

## 5. Company creation module (Launch track)

Company creation follows the process of **Legal Plus** ([legalplus.ma](https://legalplus.ma/en/business-creation/)), a Moroccan online company-formation platform (brand of LEGAL SERVICES SARLAU, acting as an intermediary). ZidStep reproduces its steps; the partner side is simulated until a real integration exists.

### 5.1 What the entrepreneur does (Legal Plus flow)

1. Choose a legal form: SARL AU, SARL, SAS, SA, subsidiary or branch office.
2. Fill in the company and founder details online.
3. Legal Plus drafts, checks and files the documents with the authorities.
4. Sign the founding documents electronically.
5. Follow the file in real time until the company is registered.

### 5.2 Official steps Legal Plus handles

| # | Step | Authority | Output |
|---|---|---|---|
| 1 | Name reservation | OMPIC | Certificat négatif, ICE number |
| 2 | Preparation of company documents (statutes and related deeds) | Legal Plus | Draft documents |
| 3 | E-signature of founding documents | Founder | Signed documents |
| 4 | Registration of the deeds | DGI | Registered deeds |
| 5 | Business tax (taxe professionnelle) and tax ID | DGI | IF number |
| 6 | Trade register filing (Modèle 7 or Modèle J) | Commercial court | RC number |
| 7 | Social security registration | CNSS | CNSS number |
| 8 | Legal publications | Legal notices newspaper and Bulletin Officiel | Publication references |

Stated timelines: about 7–15 working days once the file is complete (SARL 7–14, SARL AU 10–14, SA 10–15). Legal Plus's own pages vary slightly on these figures.

Capital deposit is not one of Legal Plus's listed steps. Their SARL FAQ says a blocked bank deposit is needed only when the capital exceeds 100,000 MAD (one quarter of it).

### 5.3 What ZidStep adds

- **Bank account linked to the company from day one.** The CIH onboarding (section 4.2) starts as soon as step 1 returns the ICE, and the account is activated when step 6 returns the RC. When the capital exceeds 100,000 MAD, the blocked deposit goes into a CIH account that becomes the operating account after registration.
- **Nothing typed twice.** The ICE, IF, RC and CNSS numbers from steps 1, 5, 6 and 7 feed straight into CIH's KYB step.
- **One tracker** for the eight steps above, each with its authority, status and expected date, plus a document folder (certificat négatif, statutes, registered deeds, RC extract, publications).
- **A first-year compliance calendar** with VAT, corporate tax and CNSS deadlines.

### 5.4 Simulation and labels

Each of the eight steps resolves with a plausible response after a short delay and is labelled "partner, simulated" in the UI and on the integration slide. The module exposes the same interface a real Legal Plus integration would use (`create_case`, `get_case`, step events), so it can be swapped later without changing routes or UI.

### 5.5 Points to settle with Legal Plus

- **Competing payment account:** Legal Plus offers its own business payment account with Chari, a payment institution licensed by Bank Al-Maghrib. A partnership would need to position CIH as the bank account for ZidStep customers.
- **API access:** no public API is listed. The integration model (API, webhook or manual handoff) is unknown.

## 6. Implementation plan

Order matters: each step depends on the one before it.

1. **Get the CIH sandbox files** from the organisers: `baas-pro-tpe-openapi.yaml`, the Postman collection and `webhook-exemple.json`. Start the mock with `npx @stoplight/prism-cli mock baas-pro-tpe-openapi.yaml`. If the files are unavailable, write mock responses from the PDF examples and label those calls "simulated".
2. **Scaffold FastAPI**: project layout, `.env` loading, CORS for the UI origin, health check.
3. **`cih_client.py`**: token cache, idempotency keys, error mapping, source labels. Test against Prism.
4. **Accounts and invoices**: `GET /accounts`, transactions, `POST /invoices` with the payment link.
5. **Webhook path**: `/webhooks/cih` with signature check, `/events` SSE, `/demo/simulate-payment`.
6. **Onboarding**: the chained flow with streamed steps.
7. **Copilot**: CIH calls plus `copilot_rules.py`.
8. **UI wiring**: replace the seeded data in `index.html` with `fetch()` calls, keeping the seeded data as an offline fallback with a visible "simulated" label.
9. **Cards and financing** if time allows.
10. **Company creation module**, following the Legal Plus steps in section 5, on simulated partner responses.

Budget: steps 2–8 in about 3–4 hours.

Tests (pytest): the token refresh, idempotency key reuse on retry, webhook signature accept and reject, the Copilot rules on fixed inputs, and one end-to-end run against the Prism mock.

## 7. Risks

- **Missing mock files**: no sandbox to call. Fallback in step 1 keeps the integration note honest.
- **Disk space**: about 170 MB was free when this was planned. Prism through `npx` plus Python packages can fill it, so free a few GB before starting.
- **Time**: the backend competes with pitch rehearsal. Steps 9 and 10 are the first to drop.
