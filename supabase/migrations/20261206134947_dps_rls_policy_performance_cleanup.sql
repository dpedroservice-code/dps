-- Applied to the dedicated DPS Supabase project.
-- Split write policies by command to avoid redundant permissive SELECT policies.
-- Read access remains controlled by the separate *_read policies.

drop policy if exists departments_catalog_write on public.departments;
create policy departments_catalog_insert on public.departments for insert to authenticated
with check (private.has_company_role(company_id, array['owner','admin','manager','catalog']));
create policy departments_catalog_update on public.departments for update to authenticated
using (private.has_company_role(company_id, array['owner','admin','manager','catalog']))
with check (private.has_company_role(company_id, array['owner','admin','manager','catalog']));
create policy departments_catalog_delete on public.departments for delete to authenticated
using (private.has_company_role(company_id, array['owner','admin','manager','catalog']));

drop policy if exists service_categories_catalog_write on public.service_categories;
create policy service_categories_catalog_insert on public.service_categories for insert to authenticated
with check (private.has_company_role(company_id, array['owner','admin','manager','catalog']));
create policy service_categories_catalog_update on public.service_categories for update to authenticated
using (private.has_company_role(company_id, array['owner','admin','manager','catalog']))
with check (private.has_company_role(company_id, array['owner','admin','manager','catalog']));
create policy service_categories_catalog_delete on public.service_categories for delete to authenticated
using (private.has_company_role(company_id, array['owner','admin','manager','catalog']));

drop policy if exists services_catalog_write on public.services;
create policy services_catalog_insert on public.services for insert to authenticated
with check (private.has_company_role(company_id, array['owner','admin','manager','catalog']));
create policy services_catalog_update on public.services for update to authenticated
using (private.has_company_role(company_id, array['owner','admin','manager','catalog']))
with check (private.has_company_role(company_id, array['owner','admin','manager','catalog']));
create policy services_catalog_delete on public.services for delete to authenticated
using (private.has_company_role(company_id, array['owner','admin','manager','catalog']));

drop policy if exists product_categories_catalog_write on public.product_categories;
create policy product_categories_catalog_insert on public.product_categories for insert to authenticated
with check (private.has_company_role(company_id, array['owner','admin','manager','catalog']));
create policy product_categories_catalog_update on public.product_categories for update to authenticated
using (private.has_company_role(company_id, array['owner','admin','manager','catalog']))
with check (private.has_company_role(company_id, array['owner','admin','manager','catalog']));
create policy product_categories_catalog_delete on public.product_categories for delete to authenticated
using (private.has_company_role(company_id, array['owner','admin','manager','catalog']));

drop policy if exists products_catalog_write on public.products;
create policy products_catalog_insert on public.products for insert to authenticated
with check (private.has_company_role(company_id, array['owner','admin','manager','catalog']));
create policy products_catalog_update on public.products for update to authenticated
using (private.has_company_role(company_id, array['owner','admin','manager','catalog']))
with check (private.has_company_role(company_id, array['owner','admin','manager','catalog']));
create policy products_catalog_delete on public.products for delete to authenticated
using (private.has_company_role(company_id, array['owner','admin','manager','catalog']));

drop policy if exists customers_team_write on public.customers;
create policy customers_team_insert on public.customers for insert to authenticated
with check (private.has_company_role(company_id, array['owner','admin','manager','sales']));
create policy customers_team_update on public.customers for update to authenticated
using (private.has_company_role(company_id, array['owner','admin','manager','sales']))
with check (private.has_company_role(company_id, array['owner','admin','manager','sales']));
create policy customers_team_delete on public.customers for delete to authenticated
using (private.has_company_role(company_id, array['owner','admin','manager','sales']));

drop policy if exists orders_team_write on public.orders;
create policy orders_team_insert on public.orders for insert to authenticated
with check (private.has_company_role(company_id, array['owner','admin','manager','sales','finance','operations']));
create policy orders_team_update on public.orders for update to authenticated
using (private.has_company_role(company_id, array['owner','admin','manager','sales','finance','operations']))
with check (private.has_company_role(company_id, array['owner','admin','manager','sales','finance','operations']));
create policy orders_team_delete on public.orders for delete to authenticated
using (private.has_company_role(company_id, array['owner','admin','manager','sales','finance','operations']));

drop policy if exists order_items_team_write on public.order_items;
create policy order_items_team_insert on public.order_items for insert to authenticated
with check (private.has_company_role(company_id, array['owner','admin','manager','sales','finance','operations']));
create policy order_items_team_update on public.order_items for update to authenticated
using (private.has_company_role(company_id, array['owner','admin','manager','sales','finance','operations']))
with check (private.has_company_role(company_id, array['owner','admin','manager','sales','finance','operations']));
create policy order_items_team_delete on public.order_items for delete to authenticated
using (private.has_company_role(company_id, array['owner','admin','manager','sales','finance','operations']));

drop policy if exists quotes_team_write on public.quotes;
create policy quotes_team_insert on public.quotes for insert to authenticated
with check (private.has_company_role(company_id, array['owner','admin','manager','sales','finance']));
create policy quotes_team_update on public.quotes for update to authenticated
using (private.has_company_role(company_id, array['owner','admin','manager','sales','finance']))
with check (private.has_company_role(company_id, array['owner','admin','manager','sales','finance']));
create policy quotes_team_delete on public.quotes for delete to authenticated
using (private.has_company_role(company_id, array['owner','admin','manager','sales','finance']));

drop policy if exists suppliers_team_write on public.suppliers;
create policy suppliers_team_insert on public.suppliers for insert to authenticated
with check (private.has_company_role(company_id, array['owner','admin','manager','operations','finance']));
create policy suppliers_team_update on public.suppliers for update to authenticated
using (private.has_company_role(company_id, array['owner','admin','manager','operations','finance']))
with check (private.has_company_role(company_id, array['owner','admin','manager','operations','finance']));
create policy suppliers_team_delete on public.suppliers for delete to authenticated
using (private.has_company_role(company_id, array['owner','admin','manager','operations','finance']));

drop policy if exists employees_admin_write on public.employees;
create policy employees_admin_insert on public.employees for insert to authenticated
with check (private.has_company_role(company_id, array['owner','admin','manager']));
create policy employees_admin_update on public.employees for update to authenticated
using (private.has_company_role(company_id, array['owner','admin','manager']))
with check (private.has_company_role(company_id, array['owner','admin','manager']));
create policy employees_admin_delete on public.employees for delete to authenticated
using (private.has_company_role(company_id, array['owner','admin','manager']));

drop policy if exists tasks_team_write on public.tasks;
create policy tasks_team_insert on public.tasks for insert to authenticated
with check (private.has_company_role(company_id, array['owner','admin','manager','operations']));
create policy tasks_team_update on public.tasks for update to authenticated
using (private.has_company_role(company_id, array['owner','admin','manager','operations']))
with check (private.has_company_role(company_id, array['owner','admin','manager','operations']));
create policy tasks_team_delete on public.tasks for delete to authenticated
using (private.has_company_role(company_id, array['owner','admin','manager','operations']));
