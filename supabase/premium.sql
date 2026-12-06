-- Applied to the existing IceLinq project as premium_publication_history.
create table if not exists public.page_versions (
 id bigint generated always as identity primary key,
 page_id uuid not null references public.pages(id) on delete cascade,
 snapshot jsonb not null check(octet_length(snapshot::text)<200000),
 created_at timestamptz not null default now()
);
create index if not exists page_versions_recent_idx on public.page_versions(page_id,created_at desc,id desc);
alter table public.page_versions enable row level security;
revoke all on public.page_versions from public,anon,authenticated;
grant select on public.page_versions to authenticated;
grant all on public.page_versions to service_role;
create policy version_read on public.page_versions for select to authenticated using (exists(select 1 from public.pages p where p.id=page_id and public.can_access_org(p.org_id)));
create schema if not exists icelinq_private;
revoke all on schema icelinq_private from public,anon,authenticated;
create or replace function icelinq_private.archive_publication() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if new.published is not null and new.published_at is not null and (old.published is distinct from new.published or old.published_at is distinct from new.published_at) then
 insert into public.page_versions(page_id,snapshot) values(new.id,new.published);
 delete from public.page_versions where page_id=new.id and id not in (select id from public.page_versions where page_id=new.id order by created_at desc,id desc limit 30);
 end if;
 return new;
end;$$;
revoke all on function icelinq_private.archive_publication() from public,anon,authenticated;
create trigger archive_publication after update of published,published_at on public.pages for each row execute function icelinq_private.archive_publication();
insert into public.page_versions(page_id,snapshot) select id,published from public.pages where published is not null and published_at is not null;
