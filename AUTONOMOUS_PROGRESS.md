# BharatVidya School ERP — Autonomous Engineering Progress

**Role:** Senior Software Architect, Full-Stack Developer, Security & DevOps Engineer  
**Last Updated:** November 2026  
**Status:** Actively Maintained & Production Hardening  

---

## 1. Project Architecture Summary

- **Architecture:** Multi-school SaaS ERP monorepo powered by pnpm workspaces and Turborepo.
- **Frontend (`apps/web`):** Next.js 15 App Router, React 19, Tailwind CSS, official React Material-UI (`@mui/material`), `@mui/x-date-pickers`, Dayjs, Recharts, Lucide Icons.
- **Backend API (`apps/api`):** NestJS 10, Zod validation pipes, Argon2 password hashing, JWT with httpOnly cookie refresh, multi-tenant isolation, dynamic RBAC, audit logging.
- **Database (`packages/database`):** PostgreSQL 16 (published on host port `5434`), Prisma ORM, Row-Level Security (RLS) policies, Redis 7 (port `6379`).
- **Shared Domain (`packages/shared`):** Universal types, Zod schemas, role permissions, fee validation, billing logic, marks validation, and module matrix.
- **Mobile (`apps/mobile`):** Expo SDK 58, React Native 0.88, React 19, TanStack Query, Expo Router.

---

## 2. Completed Tasks

1. **Fixed Sidebar Layout & Truncation**:
   - Converted the sidebar into a sticky flex container (`lg:sticky lg:top-0 lg:h-screen flex flex-col`).
   - Added independent vertical scrolling (`custom-scrollbar`, `overscroll-contain`) so all 21 ERP modules are accessible on any screen height.
   - Pinned the user profile and Logout button into a dedicated non-overlapping `shrink-0` bottom footer.
   - Enhanced mobile slide-out drawer with backdrop blur and auto-close on selection.

2. **React Material-UI Form Controls**:
   - Upgraded `Input` / `MatInput` with `@mui/material/TextField`, floating labels, notch outlines, brand focus borders, and password visibility toggle.
   - Upgraded `Select` / `MatSelect` with native options support, preserving form data submissions and keyboard navigation.
   - Upgraded `Textarea` / `MatTextarea` with multi-line material support.
   - Added `Checkbox` / `MatCheckbox`, `Switch` / `MatSwitch`, `Radio` / `MatRadio`, and `MatButton`.

3. **Material-UI DatePicker Integration**:
   - Integrated `@mui/x-date-pickers` with Dayjs adapter.
   - Automatic delegation: any `<Input type="date" />` across the 23 ERP pages automatically renders the interactive Material calendar popup while preserving `YYYY-MM-DD` strings in `FormData` via synchronized hidden fields.

4. **API Global Exception Filter & Error Normalization**:
   - Built and registered `GlobalExceptionFilter` in NestJS `main.ts`.
   - Prevents database error leakage (P2002 -> 409 Conflict, P2025 -> 404 Not Found, P2003 -> 400 Bad Request).
   - Guarantees consistent error JSON responses: `{ statusCode, timestamp, path, message, error }`.

5. **Validation Error Extraction Bug Fix**:
   - Fixed `apps/web/src/lib/api.ts` error extraction where Zod `fieldErrors` nested in `data.message` were previously swallowed, causing forms to display generic "Request failed (400)" instead of specific field error messages.

6. **Web Error Boundaries & Not-Found Pages**:
   - Implemented `apps/web/src/app/not-found.tsx` (branded 404 page).
   - Implemented `apps/web/src/app/error.tsx` (root error boundary).
   - Implemented `apps/web/src/app/(app)/error.tsx` (in-shell page error boundary).

7. **System-Wide UI & API Resilience Hardening**:
   - Transport: Added defensive fallbacks on route seat assignments and student names to prevent runtime exceptions on partial data.
   - Library: Added safe collection mapping on copies and loans, guarding return copy actions.
   - Hostel: Added safe room allocation length checks.
   - HR & Staff: Added optional chaining on user/staff names and codes.
   - Payroll: Added safe user and employee code resolution.
   - Inventory: Upgraded stock movement form with dynamic item selection dropdown.
   - APAAR: Added student dropdown lookup and strict 12-digit client validation.
   - Messages: Enhanced outbound alert form with native Material Checkbox consent.

---

## 3. Files Modified & Created

- `apps/web/src/components/app-shell.tsx` (Sidebar flex & scroll fix)
- `apps/web/src/app/globals.css` (Custom scrollbar styling)
- `apps/web/src/components/ui/input.tsx` (React Material-UI controls + DatePicker)
- `apps/web/src/components/ui/button.tsx` (MatButton alias)
- `apps/web/src/lib/api.ts` (Zod error extraction fix)
- `apps/web/src/app/not-found.tsx` (Created: 404 page)
- `apps/web/src/app/error.tsx` (Created: root error boundary)
- `apps/web/src/app/(app)/error.tsx` (Created: in-app error boundary)
- `apps/api/src/common/http-exception.filter.ts` (Created: Prisma + HTTP exception filter)
- `apps/api/src/main.ts` (Registered global exception filter)
- `AUTONOMOUS_PROGRESS.md` (Created: engineering tracking log)

---

## 4. Test Results

- `pnpm -r run typecheck`: **All 5 workspaces PASSED (0 errors)**
- `pnpm --filter @school-erp/shared test`: **16 test files PASSED (68/68 tests)**
- `pnpm --filter @school-erp/web test`: **2 test files PASSED (4/4 tests)**
- `pnpm --filter @school-erp/api test`: **6 test files PASSED (15/15 tests)**
- `pnpm test:tenant`: **PASSED (Tenant isolation verified)**
- `pnpm test:daily`: **PASSED (Daily loop verified)**
- `pnpm test:load`: **PASSED (100/100 requests in 296ms, 0 failed)**
- Live API Health (`http://localhost:4000/api/health`): **200 OK (`{"ok":true,"service":"school-erp-api"}`)**
- Live Web Server (`http://localhost:3000/login`): **200 OK**

---

## 5. Next Recommended Tasks

1. **E2E Playwright Suite**: Run and maintain `pnpm test:e2e` against live web server.
2. **Rate Limiting (Throttler)**: Add `@nestjs/throttler` to public login/register endpoints to prevent brute-force attacks.
3. **Database Backup / Export**: Add automated tenant-level data export script.
4. **Mobile App Synchronization**: Verify Expo mobile app connects cleanly to the updated API endpoints.

---

## 6. How to Run Services

```powershell
# 1. Containers (PostgreSQL on 5434, Redis on 6379)
docker compose up -d

# 2. Both Web and API in parallel
pnpm dev

# Or separately:
# Terminal 1: Backend API
pnpm --filter @school-erp/api dev

# Terminal 2: Web Frontend
pnpm --filter @school-erp/web dev
```

