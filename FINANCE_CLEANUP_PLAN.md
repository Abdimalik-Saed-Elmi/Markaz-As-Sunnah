# Finance Cleanup – Audit & Plan

## Phase 0 – Audit Summary

### 1) Routes/Pages/Components – Old paid finance (to remove/disable)
- **Fee**: `app/dashboard/admin/(pages)/finance/(pages)/fee/` (page, add, edit, detail, list, columns, FeeForm, EditFeeForm, FeeDetail)
- **Invoice**: No standalone invoice list page in sidebar; referenced in academic period profile, student [id] route
- **Fee assign**: `app/dashboard/admin/(pages)/finance/(pages)/assign/` (page, add, edit, overview, bulk, List, Columns, AssignForm, etc.)
- **Fee category**: `app/dashboard/admin/(pages)/finance/(pages)/category/` (page, add, edit, List, Columns, CategoryForm)
- **Sponsor payments**: `app/dashboard/admin/(pages)/finance/(pages)/sponsor-payments/` (page, add, [id], [id]/edit)
- **Financial summary (fee-based)**: `app/api/admin/reports/financial-summary/route.ts`
- **Fee collection report**: `app/dashboard/admin/(pages)/reports/financial/fee-collection/page.tsx`, `app/api/admin/reports/fee-collection/route.ts`
- **Reports financial**: `app/dashboard/admin/(pages)/reports/financial/financial-summary/page.tsx` (links to finance report)
- **Donations report (standalone)**: `app/dashboard/admin/(pages)/reports/donations/page.tsx` (already redirects to finance)
- **Expenses report**: `app/dashboard/admin/(pages)/finance/(pages)/expenses/report/page.tsx` (redirects to finance report)
- **ClassroomFeesList**: `app/dashboard/admin/(pages)/finance/_components/ClassroomFeesList.tsx` (fee-based)
- **Settings**: Education & Fees section (keep for display; can simplify to “Education is FREE – no fee management”)

### 2) API routes – Old paid finance
| Route | Action |
|-------|--------|
| `/api/admin/finance/fee` (GET, POST) | Replace with 410 Gone |
| `/api/admin/finance/fee/[id]` (GET, PUT, PATCH, DELETE) | Replace with 410 Gone |
| `/api/admin/finance/fee/classroom` (GET) | Replace with 410 Gone |
| `/api/admin/finance/invoice` (GET, POST) | Replace with 410 Gone |
| `/api/admin/finance/assign` (GET, POST) | Replace with 410 Gone |
| `/api/admin/finance/assign/[id]` (GET, PATCH, DELETE) | Replace with 410 Gone |
| `/api/admin/finance/assign/bulk` (if exists) | Replace with 410 Gone |
| `/api/admin/finance/category` (GET, POST) | Replace with 410 Gone |
| `/api/admin/finance/category/[id]` (if exists) | Replace with 410 Gone |
| `/api/admin/reports/financial-summary` | Replace with 410 Gone |
| `/api/admin/reports/fee-collection` | Replace with 410 Gone |
| `/api/admin/sponsor/payments` (GET, POST) | Replace with 410 Gone |
| `/api/admin/sponsor/payments/[id]` | Replace with 410 Gone |
| `/api/admin/finance/reports` (fee/invoice reports) | Replace with 410 Gone |
| `/api/admin/finance/payment` (fee payment) | Replace with 410 Gone |

### 3) Navigation / Sidebar
- **Current**: Sidebar already shows only: Donations Dashboard, All Donations, Add Donation, All Expenses, Add Expense, Finance Report. No fee/invoice/assign/category/sponsor-payments in menu.
- **Action**: No sidebar change. Remove or redirect any in-app links to fee/assign/category/sponsor-payments so direct URLs show “disabled” or redirect.

### 4) Endpoints used by required finance UI
| UI | Endpoint | Notes |
|----|----------|--------|
| Donations dashboard totals | `GET /api/finance/summary` | Single source (getFinanceSummaryData) |
| Expenses list | `GET /api/finance/expenses` | Must return `{ success, data: { items, total, page, limit } }` |
| Finance report totals | `GET /api/finance/summary` | Same as dashboard |
| Finance report byUnit / allocated | `GET /api/admin/reports/donations` | Optional; keep for allocation breakdown |
| PDF export | `GET /api/admin/reports/finance/pdf` | Uses getFinanceSummaryData |

---

## Plan (what will be deleted / disabled / replaced)

### Deleted
- No Prisma models deleted (Fee, Invoice remain in schema; unused).
- No full file deletions for fee/assign/category/sponsor-payments pages (replace content with redirect to avoid broken layout).

### Disabled (410 Gone or redirect)
- **Backend**: All fee, invoice, assign, category, financial-summary, fee-collection, sponsor payments, finance/reports, finance/payment → return **410 Gone** with `{ success: false, message: "Disabled: students are free." }`.
- **Frontend**: Fee, Assign, Category, Sponsor-payments **pages** → redirect to `/dashboard/admin/finance` with message (or show a single “Disabled” page with link back).
- **Reports**: Fee-collection page → redirect to Finance Report. Financial-summary page → already links to finance report.

### Replaced / Fixed
- **Expenses**: Ensure GET response shape `{ success: true, data: { items, total, page, limit } }` and query includes `deletedAt: null` and `branchId | null` for legacy data.
- **Finance report “donations 0”**: Ensure report uses only `GET /api/finance/summary` for totals (already does). If report still showed 0, root cause is likely: (1) summary returned 403 for role, or (2) date/branch filter excluding all. Fix: same getFinanceSummaryData for dashboard and report; no default date filter (all-time when no dates).
- **Single source**: getFinanceSummaryData already used by summary route and PDF; no change needed except ensuring all consumers use it.

---

## Root cause (to confirm after fix)
- **Expenses not showing**: Possible causes: (1) requireExpenseDelegate returning 503 if Expense model missing; (2) requireBranchIdForRole 403 for branch-scoped role without branchId; (3) Frontend reading wrong path (e.g. `data` vs `data.data`). Query already uses `deletedAt: null` and `OR: [branchId, null]`.
- **Finance report donations 0**: Report uses `summary?.totalDonations` from `/api/finance/summary`. If 0, either summary request failed (403/401) or getFinanceSummaryData returned 0 (e.g. branch filter). Fix: ensure same branch logic (branchId OR null) and no hidden date filter; return consistent JSON shape.
