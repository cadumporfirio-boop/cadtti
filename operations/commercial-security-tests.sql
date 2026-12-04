-- Transactional tests; no test users or prices remain after rollback.
begin;
insert into auth.users(id,email,email_confirmed_at) values
 ('00000000-0000-4000-8000-000000000011','cadentti-admin-test@example.invalid',now()),
 ('00000000-0000-4000-8000-000000000012','cadentti-sales-test@example.invalid',now()),
 ('00000000-0000-4000-8000-000000000013','cadentti-outsider-test@example.invalid',now());
insert into public.cadentti_commercial_members(user_id,role) values
 ('00000000-0000-4000-8000-000000000011','admin'),
 ('00000000-0000-4000-8000-000000000012','sales');
set local role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000013',true);
do $$begin
 if (select count(*) from public.cadentti_commercial_settings)<>0 then raise exception 'Outsider read leaked'; end if;
 if (select count(*) from public.cadentti_commercial_members)<>0 then raise exception 'Member list leaked'; end if;
end$$;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000012',true);
do $$begin
 if (select count(*) from public.cadentti_commercial_settings)<>1 then raise exception 'Sales read blocked'; end if;
 update public.cadentti_commercial_settings set prices='{"test":100}'::jsonb,version=version+1 where id='main';
 if found then raise exception 'Sales wrote prices'; end if;
 begin
  insert into public.cadentti_commercial_members(user_id,role) values('00000000-0000-4000-8000-000000000013','admin');
  raise exception 'Self promotion allowed';
 exception when insufficient_privilege then null; end;
end$$;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000011',true);
do $$declare oldversion bigint; begin
 select version into oldversion from public.cadentti_commercial_settings where id='main';
 update public.cadentti_commercial_settings set prices='{"portfolio":10000,"login":2500}'::jsonb,version=version+1 where id='main' and version=oldversion;
 if not found then raise exception 'Admin update blocked'; end if;
 if (select updated_by from public.cadentti_commercial_settings where id='main')<>'00000000-0000-4000-8000-000000000011'::uuid then raise exception 'Audit actor missing'; end if;
 update public.cadentti_commercial_settings set prices='{}'::jsonb,version=version+1 where id='main' and version=oldversion;
 if found then raise exception 'Conflict overwrote prices'; end if;
 begin
  update public.cadentti_commercial_settings set prices='{"portfolio":-1}'::jsonb,version=version+1 where id='main';
  raise exception 'Negative price allowed';
 exception when check_violation then null; end;
end$$;
reset role;
set local role anon;
do $$begin
 begin
  perform 1 from public.cadentti_commercial_settings;
  raise exception 'Anonymous access allowed';
 exception when insufficient_privilege then null; end;
end$$;
reset role;
select 'PASS: outsider isolated, sales read-only, admin writes, audit, conflict, validation, anonymous blocked' as result;
rollback;
