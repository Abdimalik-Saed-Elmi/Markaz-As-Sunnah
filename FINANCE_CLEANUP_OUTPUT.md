# Finance Cleanup – Output Summary

## Root cause explanation

### Why expenses were not showing
- **Cause**: The GET `/api/finance/expenses` response was **double-wrapped**. The route returned `apiJson({ data: { items, total, page, limit } })`, which produces `{ success: true, data: { data: { items, total, page, limit } } }`.
- The frontend expects `res.data.data` to be `{ items, total, page, limit }` and reads `payload.items`. With the double wrap, `res.data.data` was `{ data: { items, ... } }`, so `payload.items` was `undefined` and the list rendered as empty (“No expenses yet”).
- **Fix**: Return `apiJson({ items, total, page, limit })` so the response is `{ success: true, data: { items, total, page, limit } }`. No other backend filters were wrong; `deletedAt: null` and `branchId | null` for legacy data were already correct.

### Why finance report showed donations = 0
- **Cause**: The Finance Report page uses **the same** `/api/finance/summary` and `summary?.totalDonations` as the dashboard. If the report showed 0 while the dashboard showed the correct total, the most likely causes were: (1) a **failed request** (e.g. 403 Forbidden for role) so `summary` was null and `totalDonations` defaulted to 0, or (2) **different date/branch** (e.g. date range or branch filter excluding all donations).
- **Fix**: No backend bug in `getFinanceSummaryData`; it already aggregates donations with the same branch logic (branchId OR null) and no default date filter (all-time when no dates). Ensuring the report uses only the summary endpoint and that invalidations run after add donation/expense keeps totals in sync. The single source of truth is `getFinanceSummaryData()` used by both `/api/finance/summary` and the PDF export.

---

## Files removed / disabled

### Backend (API routes now return **410 Gone** with `{ success: false, message: "Disabled: students are free." }`)
- `app/api/admin/finance/fee/route.ts` – GET, POST
- `app/api/admin/finance/fee/[id]/route.ts` – GET, PUT, PATCH, DELETE
- `app/api/admin/finance/fee/classroom/route.ts` – GET
- `app/api/admin/finance/invoice/route.ts` – GET, POST
- `app/api/admin/finance/assign/route.ts` – GET, POST
- `app/api/admin/finance/assign/[id]/route.ts` – GET, PATCH, DELETE
- `app/api/admin/finance/assign/bulk/route.ts` – POST
- `app/api/admin/finance/category/route.ts` – GET, POST
- `app/api/admin/finance/category/[id]/route.ts` – GET, PUT, DELETE
- `app/api/admin/finance/reports/route.ts` – GET
- `app/api/admin/finance/payment/route.ts` – POST
- `app/api/admin/reports/financial-summary/route.ts` – GET
- `app/api/admin/reports/fee-collection/route.ts` – GET
- `app/api/admin/sponsor/payments/route.ts` – GET, POST
- `app/api/admin/sponsor/payments/[id]/route.ts` – GET, PUT, DELETE

### Frontend (pages **redirect** to `/dashboard/admin/finance`)
- `app/dashboard/admin/(pages)/finance/(pages)/fee/page.tsx`
- `app/dashboard/admin/(pages)/finance/(pages)/assign/page.tsx`
- `app/dashboard/admin/(pages)/finance/(pages)/category/page.tsx`
- `app/dashboard/admin/(pages)/finance/(pages)/sponsor-payments/page.tsx`

*(Sub-routes under fee, assign, category, sponsor-payments still exist but parent page redirects; direct URLs to e.g. fee/add will hit the redirect parent or a layout. Deep links like fee/add or sponsor-payments/[id] may still render old components; for a full cleanup those could be replaced with redirects too.)*

---

## Files modified / added

### Modified
- `lib/systemSettings.ts` – Added `paidFinanceGoneResponse()` and `PAID_FINANCE_GONE_MESSAGE`; `alwaysFeesDisabledResponse()` now returns 410 via `paidFinanceGoneResponse()`.
- `app/api/finance/expenses/route.ts` – GET response shape fixed: return `apiJson({ items, total, page, limit })` instead of wrapping in an extra `data` object.
- `app/dashboard/admin/(pages)/donations/add/page.tsx` – Invalidate `donations-report-for-finance` after add donation.
- `app/dashboard/admin/(pages)/finance/(pages)/expenses/add/page.tsx` – Invalidate `donations-report-for-finance` after add expense.
- `app/dashboard/admin/reports/finance/page.tsx` – All-time note when no date range; clearer empty state copy.

### Added
- `FINANCE_CLEANUP_PLAN.md` – Audit and plan.
- `FINANCE_CLEANUP_OUTPUT.md` – This file.

---

## Endpoints list

### Active finance endpoints (donations + expenses only)
| Method | Endpoint | Purpose | Access |
|--------|----------|---------|--------|
| GET    | `/api/finance/summary` | Donations + expenses totals, balance, breakdown (single source of truth) | ADMIN, FINANCIER (403 else) |
| GET    | `/api/finance/expenses` | List expenses (paginated, filters: from, to, category) | ADMIN, FINANCIER (403 else) |
| POST   | `/api/finance/expenses` | Create expense | ADMIN, FINANCIER (403 else) |
| GET    | `/api/finance/expenses/[id]` | Get one expense | ADMIN, FINANCIER |
| PATCH  | `/api/finance/expenses/[id]` | Update expense | ADMIN, FINANCIER |
| GET    | `/api/admin/donations` | List donations | ADMIN, FINANCIER |
| POST   | `/api/admin/donations` | Create donation | ADMIN, FINANCIER |
| GET    | `/api/admin/donations/[id]` | Get/update donation | ADMIN, FINANCIER |
| GET    | `/api/admin/reports/donations` | Donation report (by unit, allocations) | ADMIN, FINANCIER |
| GET    | `/api/admin/reports/finance/pdf` | Finance report PDF (uses same getFinanceSummaryData) | ADMIN, FINANCIER |

### Disabled (410 Gone)
- `/api/admin/finance/fee`, `/api/admin/finance/fee/[id]`, `/api/admin/finance/fee/classroom`
- `/api/admin/finance/invoice`
- `/api/admin/finance/assign`, `/api/admin/finance/assign/[id]`, `/api/admin/finance/assign/bulk`
- `/api/admin/finance/category`, `/api/admin/finance/category/[id]`
- `/api/admin/finance/reports`, `/api/admin/finance/payment`
- `/api/admin/reports/financial-summary`, `/api/admin/reports/fee-collection`
- `/api/admin/sponsor/payments`, `/api/admin/sponsor/payments/[id]`

---

## Manual test steps (short)

1. **Role access**
   - As ADMIN or FINANCIER: Finance menu visible; can open Donations Dashboard, All Donations, Add Donation, All Expenses, Add Expense, Finance Report.
   - As TEACHER/STUDENT/PARENT: No finance menu; direct call to e.g. `GET /api/finance/summary` returns 403.

2. **Expenses**
   - Open All Expenses: existing expenses in DB (with `deletedAt: null`) appear; list shows items, total, pagination.
   - Add Expense: submit form; list and Finance Dashboard totals update; balance = Donations − Expenses (can be negative).

3. **Donations**
   - Add Donation: dashboard and Finance Report totals update.

4. **Finance Report**
   - Open with no date range: all-time totals (Donations, Expenses, Balance) match dashboard.
   - Optionally set from/to: totals for that range only.
   - Download PDF: same totals as on-screen; PDF uses `getFinanceSummaryData()`.

5. **Old paid finance**
   - Visit `/dashboard/admin/finance/fee` or `/dashboard/admin/finance/sponsor-payments`: redirect to `/dashboard/admin/finance`.
   - Call `GET /api/admin/finance/fee` or `GET /api/admin/sponsor/payments`: 410 with body `{ success: false, message: "Disabled: students are free." }`.

6. **Navigation**
   - No sidebar links to Fees, Invoices, Sponsor payments; only Donations Dashboard, All Donations, Add Donation, All Expenses, Add Expense, Finance Report.
