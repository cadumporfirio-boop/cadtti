-- Already applied to the connected Supabase project. Do not re-run.
create table public.cadentti_commercial_members (
 user_id uuid primary key references auth.users(id) on delete cascade,
 role text not null check (role in ('admin','sales')),
 created_at timestamptz not null default now()
);
alter table public.cadentti_commercial_members enable row level security;
revoke all on public.cadentti_commercial_members from anon, authenticated;
grant select on public.cadentti_commercial_members to authenticated;
create policy commercial_member_self on public.cadentti_commercial_members for select to authenticated using (user_id=(select auth.uid()));

create function public.cadentti_valid_prices(value jsonb) returns boolean language plpgsql immutable security invoker set search_path='' as $$
declare item jsonb;
begin
 if jsonb_typeof(value)<>'object' or pg_column_size(value)>50000 then return false; end if;
 for item in select v from jsonb_each(value) as e(k,v) loop
  if item='null'::jsonb then continue; end if;
  if jsonb_typeof(item)<>'number' then return false; end if;
  if item::text::numeric < 0 or item::text::numeric > 100000000 or trunc(item::text::numeric)<>item::text::numeric then return false; end if;
 end loop;
 return true;
end; $$;
revoke all on function public.cadentti_valid_prices(jsonb) from public,anon;
grant execute on function public.cadentti_valid_prices(jsonb) to authenticated,service_role;

create table public.cadentti_commercial_settings (
 id text primary key check(id='main'),
 prices jsonb not null default '{}'::jsonb check(public.cadentti_valid_prices(prices)),
 version bigint not null default 1 check(version>0),
 updated_at timestamptz not null default now(),
 updated_by uuid
);
alter table public.cadentti_commercial_settings enable row level security;
revoke all on public.cadentti_commercial_settings from anon,authenticated;
grant select on public.cadentti_commercial_settings to authenticated;
grant update(prices,version) on public.cadentti_commercial_settings to authenticated;
create policy commercial_read on public.cadentti_commercial_settings for select to authenticated
 using(exists(select 1 from public.cadentti_commercial_members where user_id=(select auth.uid())));
create policy commercial_admin_update on public.cadentti_commercial_settings for update to authenticated
 using(exists(select 1 from public.cadentti_commercial_members where user_id=(select auth.uid()) and role='admin'))
 with check(exists(select 1 from public.cadentti_commercial_members where user_id=(select auth.uid()) and role='admin'));
create function public.cadentti_stamp_prices() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 if new.version<>old.version+1 then raise exception 'Version conflict'; end if;
 new.updated_at=now();
 new.updated_by=auth.uid();
 return new;
end; $$;
revoke all on function public.cadentti_stamp_prices() from public,anon,authenticated;
create trigger cadentti_prices_version before update on public.cadentti_commercial_settings for each row execute function public.cadentti_stamp_prices();
insert into public.cadentti_commercial_settings(id) values('main');
comment on table public.cadentti_commercial_settings is 'Cadentti internal price table; prices are integer BRL cents. No Ritmo training data.';

create schema if not exists cadentti_private;
revoke all on schema cadentti_private from public,anon,authenticated;
create table cadentti_private.commercial_invites (
 email text primary key,
 role text not null check(role in ('admin','sales'))
);
alter table cadentti_private.commercial_invites enable row level security;
revoke all on cadentti_private.commercial_invites from public,anon,authenticated;
create function cadentti_private.accept_commercial_invite() returns trigger
 language plpgsql security definer set search_path='' as $$
begin
 if new.email_confirmed_at is not null then
  insert into public.cadentti_commercial_members(user_id,role)
   select new.id,i.role from cadentti_private.commercial_invites i
   where i.email=lower(new.email)
   on conflict(user_id) do nothing;
 end if;
 return new;
end; $$;
revoke all on function cadentti_private.accept_commercial_invite() from public,anon,authenticated;
create trigger cadentti_commercial_invite after insert or update of email_confirmed_at on auth.users
 for each row execute function cadentti_private.accept_commercial_invite();
comment on function cadentti_private.accept_commercial_invite() is 'Auth-only trigger: provisions a pre-approved email after confirmation. Not callable through the Data API.';
