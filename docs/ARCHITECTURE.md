# Architecture

## Overview

```
Browser (phone or desktop)
   │  http://localhost:5173
   ▼
Vite dev server (React + Tailwind)
   │  /api/* is forwarded to Django
   ▼
Django (localhost:8000)
   ├── /api/...    Django Ninja endpoints (JSON)
   ├── /api/docs   live API documentation
   ├── /admin      Django admin (office back-office)
   └── MySQL       docker-compose (localhost:3306)
```

The browser only ever talks to one origin. In development Vite forwards `/api` to Django; when we deploy, Django will serve the built React files itself. Because it's one origin, login should use Django's normal **session cookies** with **CSRF protection**, not tokens stored in the browser.

## Backend (Django + Django Ninja)

**What exists:** `config/api.py` holds the single `NinjaAPI` object (authenticated by default; health, CSRF, login, and signup are public). Apps: `accounts` (users, login, signup, roles), `projects` (customers, intake, photos), `estimates` (tiers, estimates, proposals, approvals), `workorders` (work orders, crew, notes), `audit` (audit log). See [API.md](API.md) for the endpoint map.

**Conventions to follow as you build:**
- **One router per app** in `apps/<app>/api.py`, registered in `config/api.py` with `api.add_router(...)`.
- **Schemas** (Ninja `Schema` classes) define the exact fields going in and out. They validate input automatically and appear in `/api/docs`, which is the contract the frontend relies on.
- **Permissions are enforced on the server.** Every endpoint that returns protected data must check the user's role or filter the query to what that user may see (e.g. employees only get their assigned work orders). Hiding a button in React is never a permission check.
- **Account access:** anyone can register an employee or customer account. Owners correct roles and link customer accounts to customer records; the last active owner cannot be demoted. Create the first owner with `python manage.py createsuperuser`.
- **Errors** return JSON with a proper status code: 401 not signed in, 403 not allowed, 404 not found, 422 invalid input.
- **Business logic** that touches several tables (e.g. proposal approval → snapshot → work order) goes in a `services.py` module inside the app and runs in a database transaction.
- **Django admin** is for back-office administration and reference data. Owners can manage team roles in the React app; day-to-day work also happens there.

### Roles (from the playbook)

| Role | Sees |
|---|---|
| `owner` | Everything, including financials. Admin access. |
| `estimator` | All projects, estimates, financials |
| `employee` | Only work orders assigned to them; sees the labor allocation, no customer price or other cost allocations |
| `subcontractor` | Assigned scope plus their own labor budget/hours; no customer price |
| `customer` | Proposals and work orders for the customer record linked to their account |

Customers can use the authenticated portal or existing private, unguessable links. Customer
accounts have no project access until an owner links them to a customer record.

## Frontend (React + Tailwind, JavaScript)

**What exists:** `src/App.jsx` routes sign-in/sign-up, an office dashboard, project intake and tracking, customer management, estimates and proposals, crew work orders, and owner-only user and quality-tier management. Customers review and approve proposals and follow approved work through the authenticated portal or private public links. Staff routes are protected by role; the pages are lazy-loaded, and Tailwind uses shared monochrome design tokens from `src/index.css`.

**Frontend libraries in use:**

| Need | Library |
|---|---|
| Pages and URLs | React Router |
| Loading and saving data | TanStack Query |
| Forms and validation | React Hook Form + Zod |
| English/Spanish | i18next + react-i18next |

**Conventions to follow as you build:**
- **Keep every backend call in one place** (e.g. `src/api/`), not scattered `fetch` calls in components. Non-GET requests must send Django's CSRF token (`X-CSRFToken` header, read from the `csrftoken` cookie).
- **No hard-coded UI text:** every label lives in the English and Spanish translation files. Free text typed by users (instructions, notes) is shown exactly as written and is never auto-translated.
- **Styling:** Tailwind utility classes with the shared colors in `src/index.css` (`bg-brand`, `text-ink`, `border-line`, …). Design mobile-first: start with the phone layout, then add `sm:`/`md:` changes.

## Local data and files

- MySQL runs in Docker. Each developer has their own database.
- Uploaded photos should be stored under `backend/media/` (git-ignored) and served only through permission-checked endpoints, never as public files.
- Emails print to the backend terminal instead of being sent.

## Production

Django serves the built React app (`frontend/dist`) with WhiteNoise, so production is still one origin. See [DEPLOYMENT.md](DEPLOYMENT.md).

## Not decided yet

- Hosting (cPanel vs. a managed host). The app is set up so this only changes configuration (cPanel uses `backend/passenger_wsgi.py`).
- Production email provider and photo storage location.
