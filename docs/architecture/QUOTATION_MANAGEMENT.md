# PKM CORPORATIONS — Quotation Management Architecture (Phase 7)

## Business Document Policy (No Payments)
A quotation is a **formal business quotation** — NOT a payment request, checkout invoice, or payment gateway trigger. No Razorpay, Stripe, UPI, card, or bank transfer collection exists anywhere.

## Calculation Engine (`lib/phase7/calculations.ts`)
- Recomputed deterministically **server-side** on every create (`POST /api/quotations/manage`).
- Supports `quantity`, `unit`, `unit_price`, fixed or percentage discounts (clamped `<= subtotal`), and tax percentage (`0..100%`).
- Exact 2-decimal rounding (`roundMoney`) prevents IEEE-754 floating-point drift.

## Status & Approval Workflow
`draft` → `pending_approval` → `approved` → `sent` → `viewed` → `accepted` | `rejected` | `expired` | `cancelled`.

- **Customers:** View ONLY their own quotations with status in `('sent', 'viewed', 'accepted', 'rejected', 'expired', 'cancelled')`. Opening a `sent` quotation automatically records `viewed_at` and flips status to `viewed`. `internal_notes` are **stripped server-side** and never sent to customers or printed in PDFs. Customers may accept/reject with an optional note via `POST /api/quotations/[id]/respond`.
- **Division Managers:** Create, update, approve, send, and download PDFs strictly for their assigned `division_id`.
- **Central Admins (`super_admin`, `operations_admin`):** Full visibility and management across all five divisions.

## Downloadable PDF (`lib/phase7/pdf.ts`)
- Pure TypeScript, zero-dependency PDF 1.4 generator streaming `application/pdf` from `GET /api/quotations/[id]/pdf`.
- Styled with PKM midnight navy header banner (`#101C32`), metallic gold accent bar (`#D7AD63`), structured line-item table, summary totals, terms, and explicit **"NOT a payment request"** footer disclaimer.
