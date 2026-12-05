-- Run once in a NEW Supabase project. No sample credentials or public writes.
create table public.organisations(id uuid primary key default gen_random_uuid(),name text not null,active boolean not null default true,created_at timestamptz default now());
create table public.platform_admins(user_id uuid primary key references auth.users on delete cascade);
create table public.memberships(org_id uuid references public.organisations on delete cascade,user_id uuid references auth.users on delete cascade,role text not null check(role in ('owner','editor')),primary key(org_id,user_id));
create table public.pages(id uuid primary key default gen_random_uuid(),org_id uuid not null references public.organisations on delete cascade,slug text unique not null check(slug ~ '^[a-z0-9][a-z0-9-]{0,59}$' and slug not in ('api','admin','login','dashboard')),draft jsonb not null default '{}'::jsonb,published jsonb,published_at timestamptz,created_at timestamptz default now(),updated_at timestamptz default now(),check(octet_length(draft::text)<200000),check(published is null or octet_length(published::text)<200000));
create table public.daily_analytics(page_id uuid references public.pages on delete cascade,day date not null,kind text not null check(kind in ('view','click')),block_id text not null default '',source text not null,device text not null,qr boolean not null default false,count bigint not null default 0,primary key(page_id,day,kind,block_id,source,device,qr));
create index analytics_day_idx on public.daily_analytics(page_id,day desc);
alter table public.organisations enable row level security;
alter table public.platform_admins enable row level security;
alter table public.memberships enable row level security;
alter table public.pages enable row level security;
alter table public.daily_analytics enable row level security;
create function public.is_platform_admin() returns boolean language sql stable security definer set search_path='' as $$select exists(select 1 from public.platform_admins where user_id=auth.uid())$$;
create function public.can_access_org(p_org uuid) returns boolean language sql stable security definer set search_path='' as $$select public.is_platform_admin() or ((auth.jwt()->'app_metadata'->>'must_change_password') is distinct from 'true' and exists(select 1 from public.memberships m join public.organisations o on o.id=m.org_id where m.org_id=p_org and m.user_id=auth.uid() and o.active))$$;
revoke all on function public.is_platform_admin() from public;
revoke all on function public.can_access_org(uuid) from public;
grant execute on function public.is_platform_admin(),public.can_access_org(uuid) to authenticated;
create policy org_read on public.organisations for select to authenticated using(public.can_access_org(id));
create policy own_memberships on public.memberships for select to authenticated using(user_id=auth.uid() or public.is_platform_admin());
create policy page_read on public.pages for select to authenticated using(public.can_access_org(org_id));
create policy page_edit on public.pages for update to authenticated using(public.can_access_org(org_id)) with check(public.can_access_org(org_id));
revoke insert,delete,update on public.pages from anon,authenticated;
grant update(draft,published,published_at,updated_at) on public.pages to authenticated;
create policy analytics_read on public.daily_analytics for select to authenticated using(exists(select 1 from public.pages p where p.id=page_id and public.can_access_org(p.org_id)));
-- Anonymous users get ONLY published content, never the private draft.
create function public.public_page(p_slug text) returns jsonb language sql stable security definer set search_path='' as $$select p.published from public.pages p join public.organisations o on o.id=p.org_id where p.slug=p_slug and o.active and p.published_at is not null$$;
revoke all on function public.public_page(text) from public;
grant execute on function public.public_page(text) to anon,authenticated;
-- Analytics written through the server, not directly by public visitors.
create function public.record_event(p_slug text,p_kind text,p_block text,p_source text,p_device text,p_qr boolean) returns void language plpgsql security definer set search_path='' as $$
declare pid uuid; doc jsonb;
begin
 select p.id,p.published into pid,doc from public.pages p join public.organisations o on o.id=p.org_id where p.slug=p_slug and o.active and p.published_at is not null;
 if pid is null or p_kind not in ('view','click') or p_source not in ('instagram','facebook','google','direct','other') or p_device not in ('mobile','desktop','tablet','other') then return; end if;
 if p_kind='click' and not exists(select 1 from jsonb_array_elements(coalesce(doc->'blocks','[]'::jsonb)) b where b->>'id'=p_block and b->>'enabled' is distinct from 'false' and b->>'type' in ('link','card','social','video')) then return; end if;
 insert into public.daily_analytics(page_id,day,kind,block_id,source,device,qr,count) values(pid,(now() at time zone 'UTC')::date,p_kind,case when p_kind='view' then '' else p_block end,p_source,p_device,p_qr,1) on conflict(page_id,day,kind,block_id,source,device,qr) do update set count=public.daily_analytics.count+1;
end;$$;
revoke all on function public.record_event(text,text,text,text,text,boolean) from public,anon,authenticated;
grant execute on function public.record_event(text,text,text,text,text,boolean) to service_role;
-- Public assets, private writes scoped to the authenticated user's folder.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('page-assets','page-assets',true,2097152,array['image/jpeg','image/png','image/webp','image/gif']);
create policy asset_read on storage.objects for select to public using(bucket_id='page-assets');
create policy asset_insert on storage.objects for insert to authenticated with check(bucket_id='page-assets' and (storage.foldername(name))[1]=auth.uid()::text);
create policy asset_delete on storage.objects for delete to authenticated using(bucket_id='page-assets' and (storage.foldername(name))[1]=auth.uid()::text);
-- Explicit grants keep this compatible with projects that disable automatic API grants.
grant usage on schema public to anon,authenticated,service_role;
grant select on public.organisations,public.memberships,public.pages,public.daily_analytics to authenticated;
grant all on public.organisations,public.platform_admins,public.memberships,public.pages,public.daily_analytics to service_role;
