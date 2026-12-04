# API overview

The exact contract (every field and type) is the live docs at
**http://localhost:8000/api/docs**. This page is the map. All paths start with `/api`.
The React helpers for every endpoint are in `frontend/src/api/client.js`.

**Rules for the frontend**
- Call `GET /auth/csrf` once on app start; send `X-CSRFToken` on every non-GET request
  (`client.js` does this).
- Sign-in uses the session cookie. `401` = not signed in, `403` = role not allowed,
  `404` = not found (also returned for jobs you are not assigned to), `409` = conflict (such as
  duplicate email or attempting to demote the last active owner), `410` = link revoked/expired,
  `422` = invalid input.
- Money is a **string** like `"1250.00"`. Field names are `snake_case`.
- Totals are always calculated by the server. Never send totals.

## Auth and users
| Method | Path | Who | Purpose |
|---|---|---|---|
| GET | `/auth/csrf` | anyone | sets the CSRF cookie |
| POST | `/auth/login` | anyone | `{email, password}` → current user |
| POST | `/auth/signup` | anyone | `{name, email, password, role}` → creates and signs in an employee or customer (default: employee) |
| POST | `/auth/logout` | signed in | |
| GET / PATCH | `/auth/me` | signed in | current user / change `locale` (`en`, `es`) |
| GET | `/users?role=employee` | office | crew picker |
| PATCH | `/users/{id}` | owner | `{role, customer_id?}` → change role and optionally link a customer account; the last active owner cannot be demoted |

## Intake (owner, estimator)
| Method | Path | Purpose |
|---|---|---|
| GET, POST | `/customers` | search (`?search=`), create |
| GET, PUT | `/customers/{id}` | |
| GET | `/projects` | dashboards; `?status=`, `?search=`, `?ordering=due_date` (estimator queue) |
| GET | `/projects/summary` | count per status |
| POST | `/projects` | create with customer/site survey and nested `areas[].scope_items[]` (new or existing customer) |
| GET, PUT | `/projects/{id}` | detail / **Save Draft** (send the whole form) |
| POST | `/projects/{id}/submit` | **Submit for Estimate** |
| DELETE | `/projects/{id}` | owner, drafts only |
| POST | `/projects/{id}/photos` | multipart: `files` (many), optional `area_id`, `caption` |
| GET | `/photos/{id}/file` | the image (office, or crew assigned to the job) |
| PATCH, DELETE | `/photos/{id}` | move to another area, caption / delete |

The site survey stores the on-site contact and preferred contact method, occupancy,
furniture protection, surface condition and repairs, access/parking, pets, permitted
work hours, color notes, and customer quality requirements. Do not enter door, alarm,
or lockbox codes. Staff work-order details include the site survey; customer work-order
links deliberately omit it.

## Estimating and proposals (owner, estimator)
| Method | Path | Purpose |
|---|---|---|
| GET | `/quality-tiers` | active, owner-approved customer-facing finish tiers |
| GET | `/quality-tiers/manage` | owner: list all tiers, including inactive |
| POST | `/quality-tiers/manage` | owner: create an approved tier |
| PATCH | `/quality-tiers/manage/{id}` | owner: update tier; wording changes increment its version |
| POST | `/projects/{id}/estimate` | open/create estimate (pre-filled from scope) |
| GET, PUT | `/estimates/{id}` | tier, labor/material/office percentages, terms, lines → server totals and margin |
| POST | `/estimates/{id}/proposals` | freeze a new version, returns the private link **once** |
| POST | `/proposals/{id}/link` | Copy Link (makes a new link; old one stops working) |
| POST | `/proposals/{id}/email` | Send by Email (also returns the link) |
| POST | `/proposals/{id}/revoke` | |

Allocation percentages apply to the signed customer price. Defaults are 30% labor, 10%
materials, and 10% office costs; their sum cannot exceed 100%. Margin is the remainder.
The legacy per-line `estimated_material_cost` field remains in the API for compatibility,
but does not contribute to these allocation totals.

## Work orders
| Method | Path | Who | Purpose |
|---|---|---|---|
| GET | `/work-orders` | office, employee, subcontractor | office: all; crew: assigned active jobs (`?status=completed` for completed assignments) |
| GET | `/work-orders/{id}` | office, assigned employee/subcontractor | role-shaped detail; office sees allocations, employees see only labor amount, subcontractors see their own budget/hours |
| PATCH | `/work-orders/{id}` | office | schedule/status; response has `warnings` |
| PUT | `/work-orders/{id}/assignments` | office | full crew list + person in charge + sub budgets |
| POST | `/work-orders/{id}/notes` | office | change note (signed scope never changes) |
| POST | `/work-orders/{id}/customer-link` | office | new customer link |

## Customer portal and public pages
| Method | Path | React page | Purpose |
|---|---|---|---|
| GET | `/customer/portal/proposals` | `/customer/portal` | signed-in customer: linked, unexpired proposals and approved estimates |
| GET | `/customer/portal/proposals/{id}` | `/customer/portal/proposals/:id` | signed-in customer: own proposal details |
| POST | `/customer/portal/proposals/{id}/approve` | `/customer/portal/proposals/:id` | signed-in customer: `{signer_name, signature, selected_optional_item_ids, accept_terms}` → approves and creates the work order |
| GET | `/customer/portal/work-orders` | `/customer/portal` | signed-in customer: work orders for their linked customer record |
| GET | `/public/proposals/{token}` | `/p/:token` | public-link proposal review for customers without accounts |
| POST | `/public/proposals/{token}/approve` | `/p/:token` | public-link approval; same payload as portal approval |
| GET | `/public/work-orders/{token}` | `/w/:token` | public-link scope, tier, schedule, crew names |

Customer accounts can sign up, but an owner must link each account to a customer record before
it can access that customer's proposals and work orders. Customer portal responses exclude
internal allocations, labor budgets, and margin.
