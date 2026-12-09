# DPS Business Central — Supabase

## Dedicated project
- Supabase project: `dps-business-central`
- Project ref: `rcieyycaungzsxheklxz`
- Region: `eu-west-1` (Europe)
- Project URL: `https://rcieyycaungzsxheklxz.supabase.co`
- Organization: `dpedroservice-code's Org`
- Quoted project creation cost at setup: USD 0/month. Usage and future plan changes are subject to Supabase billing terms.
- Isolated from `kanawasoft-1-0-isolated`.

## Database foundation deployed
Tables created with RLS enabled:
`companies`, `company_memberships`, `departments`, `service_categories`, `services`, `product_categories`, `products`, `customers`, `orders`, `order_items`, `quotes`, `suppliers`, `employees`, `tasks`, `audit_logs`.

Seed data:
- Company: D.PEDRO SOLUÇÕES LDA
- Company ID: `8e8d4d3a-87a4-4b1c-9a30-9c91dfc0d3a1`
- 12 departments.

## Roles
`owner`, `admin`, `manager`, `catalog`, `sales`, `operations`, `finance`, `viewer`.

Membership provisioning is intentionally server-side only. No user has been assigned the owner role yet. Do not create a client-side bootstrap or allow users to edit their own role.

## Security
- RLS enabled on all 15 public tables.
- No SELECT privilege granted to `anon`.
- Authenticated access is limited by company membership and role policies.
- Authorization helpers are in the unexposed `private` schema and use `SECURITY DEFINER` with a fixed search path.
- Audit log entries can be inserted by a member and read only by owner/admin; no update/delete policies.
- Never expose a Supabase secret/service-role key in browser code.

## Validation
- Supabase project reached `ACTIVE_HEALTHY`.
- Supabase issues/advisors after policy cleanup: no findings at warning severity or higher.
- Database inspection confirmed RLS enabled on all 15 tables and no `anon` SELECT grants.
- Authenticated end-to-end tests are pending until the first owner account is securely provisioned.

## Migration tracking
The first two migrations were applied directly to the remote project using the Supabase management integration:
- `20261206134919_dps_central_foundation_auth_rls`
- `20261206134947_dps_rls_policy_performance_cleanup`

Before adopting Supabase CLI migration workflows, export/reconcile the remote baseline into the repository. The cleanup migration source is committed alongside this document. Do not replay the remote-applied migrations on an already initialized project.
