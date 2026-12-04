# Data model

This is the single source of truth for tables. Update it in the same PR as the migration. Don't create tables that aren't described here without proposing them first.

## Built

### `accounts.User`
| Field | Notes |
|---|---|
| email | unique, used to sign in; stored lowercase and matched case-insensitively |
| name | |
| role | `owner`, `estimator`, `employee`, `subcontractor`, `customer` |
| customer | optional one-to-one link to `projects.Customer`; owners link accounts after signup |
| locale | `en` or `es`, the user's UI language |
| is_active | inactive users cannot sign in |
| is_staff | can use the Django admin |

### `projects` app
| Table | Fields | Notes |
|---|---|---|
| Customer | name, email, phone | optional linked login account |
| Project | customer, title, site_address, project_type (`interior`/`exterior`/`both`), status, notes, important_instructions, site contact, occupancy, furniture protection, surface condition, repair notes, access/parking, pets, allowed work window, color notes, customer quality requirements, requested_start_date, requested_end_date, estimate_due_date, created_by | status: `draft` → `waiting_for_estimate` → `estimating` → `proposal_sent` → `approved` (or `cancelled`); access fields must not contain lockbox/alarm/door codes |
| Area | project, name, sequence | room / elevation / component |
| ScopeItem | area, description, prep, products, color, sheen, dimensions, included (false = exclusion), optional, unit, quantity, sequence | |
| Photo | project, area (optional), file, content_type, size, caption, uploaded_by, uploaded_at | stored under `MEDIA_ROOT`, served only via `/api/photos/{id}/file` |

### `estimates` app
| Table | Fields | Notes |
|---|---|---|
| QualityTier | name, description, version, active, sequence | customer-facing wording approved and managed by an owner in the app |
| Estimate | project (one per project), tier, labor_allocation_percent (default 30), material_allocation_percent (default 10), office_cost_percent (default 10), terms, prepared_by | Allocation percentages use the signed customer price; combined allocations cannot exceed 100%; margin is the remainder |
| EstimateItem | estimate, scope_item (optional, for grouped prices), description, unit_price, quantity, optional, estimated_material_cost, sequence | line_total = unit_price × quantity; legacy `estimated_material_cost` remains for compatibility and is not used in allocation totals |
| Proposal | estimate, version, token_hash, status (`sent`/`approved`/`revoked`/`superseded`), snapshot (JSON), base_total, expires_at, created_by | snapshot is customer-safe: no costs or margin |
| Approval | proposal (one-to-one), signer_name, signature, signed_at, ip_address, user_agent, selected_item_ids, accepted_snapshot, final_amount | never edited |

### `workorders` app
| Table | Fields | Notes |
|---|---|---|
| WorkOrder | project, approval (one-to-one = exactly one work order per approval), status (`awaiting_assignment`/`scheduled`/`in_progress`/`completed`), start_date, arrival_time, estimated_working_days, allowed_work_window, completion_deadline, customer_token_hash | scope comes from `approval.accepted_snapshot` |
| WorkOrderAssignment | work_order, user, is_person_in_charge, labor_budget, estimated_hours, assigned_at | unique (work_order, user); budget/hours shown only to that subcontractor and office |
| ChangeNote | work_order, author, note, created_at | changes after signature |

### `audit` app
| Table | Fields | Notes |
|---|---|---|
| AuditLog | actor (empty for customer links), action, record_type, record_id, old_values, new_values, created_at | proposal sent/approved, links rotated, crew and schedule changes |

### Rules to keep in mind
- An approved proposal's snapshot is **never edited**. Later changes are notes or a new approval.
- Exactly **one** work order per approved proposal, even if "approve" is submitted twice. Enforce with a unique constraint plus a transaction.
- Proposal links store a **hash** of the token, never the raw token. Signed-in customers can see only proposals and work orders for their linked customer record.
- Money is stored as `DecimalField`, never float.
