-- Apply only in the dedicated BRIDAN project. No destructive operations.
begin;
create table if not exists public.bridan_filters (
 sku text primary key check(length(sku) between 1 and 80),
 slug text not null unique check(slug ~ '^ref-[a-z0-9-]+$'),
 name text not null check(length(name) between 1 and 250),
 description text not null check(length(description) between 1 and 2000),
 category text not null check(category in ('Kits','Filtros de aire','Filtros de aceite','Filtros de combustible','Filtros de polen','Filtros de caja','Filtros hidráulicos','Otros repuestos')),
 sort_order integer not null default 2147483647 check(sort_order>0),
 price integer check(price>0),
 visible boolean not null default false
);
create table if not exists public.bridan_filter_details (
 sku text primary key references public.bridan_filters(sku) on delete cascade,
 stock integer check(stock>=0),
 historical_rank integer check(historical_rank>0),
 historical_units integer check(historical_units>=0)
);
alter table public.bridan_filters enable row level security;
alter table public.bridan_filter_details enable row level security;
revoke all on public.bridan_filters,public.bridan_filter_details from public,anon,authenticated;
grant select on public.bridan_filters to anon,authenticated;
grant insert on public.bridan_filters to authenticated;
grant update(name,description,category,price,visible) on public.bridan_filters to authenticated;
grant select on public.bridan_filter_details to authenticated;
grant insert(sku,stock),update(stock) on public.bridan_filter_details to authenticated;
grant all on public.bridan_filters,public.bridan_filter_details to service_role;
create policy "Public visible filters" on public.bridan_filters for select to anon,authenticated using(visible);
create policy "BRIDAN admins read all filters" on public.bridan_filters for select to authenticated using((select auth.jwt()->'app_metadata'->>'bridan_admin')='true');
create policy "BRIDAN admins insert filters" on public.bridan_filters for insert to authenticated with check((select auth.jwt()->'app_metadata'->>'bridan_admin')='true');
create policy "BRIDAN admins update filters" on public.bridan_filters for update to authenticated using((select auth.jwt()->'app_metadata'->>'bridan_admin')='true') with check((select auth.jwt()->'app_metadata'->>'bridan_admin')='true');
create policy "BRIDAN admins read details" on public.bridan_filter_details for select to authenticated using((select auth.jwt()->'app_metadata'->>'bridan_admin')='true');
create policy "BRIDAN admins insert details" on public.bridan_filter_details for insert to authenticated with check((select auth.jwt()->'app_metadata'->>'bridan_admin')='true');
create policy "BRIDAN admins update details" on public.bridan_filter_details for update to authenticated using((select auth.jwt()->'app_metadata'->>'bridan_admin')='true') with check((select auth.jwt()->'app_metadata'->>'bridan_admin')='true');
-- Atomic edits; no SECURITY DEFINER and no access to other tables.
create or replace function public.bridan_update_filter(p_sku text,p_name text,p_description text,p_category text,p_price integer,p_stock integer,p_visible boolean)
returns void language plpgsql security invoker set search_path='' as $$
begin
 if coalesce((select auth.jwt()->'app_metadata'->>'bridan_admin'),'') <> 'true' then raise exception 'Not authorized' using errcode='42501'; end if;
 update public.bridan_filters set name=p_name,description=p_description,category=p_category,price=p_price,visible=p_visible where sku=p_sku;
 if not found then raise exception 'Unknown SKU'; end if;
 insert into public.bridan_filter_details(sku,stock) values(p_sku,p_stock) on conflict(sku) do update set stock=excluded.stock;
end;
$$;
revoke all on function public.bridan_update_filter(text,text,text,text,integer,integer,boolean) from public,anon,authenticated;
grant execute on function public.bridan_update_filter(text,text,text,text,integer,integer,boolean) to authenticated;
commit;
