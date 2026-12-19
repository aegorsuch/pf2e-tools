create table public.adventure_gm_turns (
  user_id uuid not null references auth.users on delete cascade,
  request_id uuid not null,
  created_at timestamptz not null default now(),
  reply text,
  primary key (user_id, request_id)
);
create table public.adventure_gm_usage (
  day date not null,
  bucket text not null,
  used integer not null default 0,
  primary key (day, bucket)
);
alter table public.adventure_gm_turns enable row level security;
alter table public.adventure_gm_usage enable row level security;
create policy "own GM replies" on public.adventure_gm_turns for select to authenticated using (auth.uid() = user_id);
revoke all on public.adventure_gm_usage from anon, authenticated;
revoke all on public.adventure_gm_turns from anon;
revoke insert, update, delete on public.adventure_gm_turns from anon, authenticated;
grant select on public.adventure_gm_turns to authenticated;
grant all on public.adventure_gm_turns, public.adventure_gm_usage to service_role;

create function public.reserve_adventure_gm_turn(p_user_id uuid, p_request_id uuid)
returns boolean language plpgsql security definer set search_path = public, pg_temp as $$
declare today date := (now() at time zone 'UTC')::date;
begin
  delete from adventure_gm_turns where user_id = p_user_id and request_id = p_request_id
    and reply is null and created_at < now() - interval '5 minutes';
  insert into adventure_gm_turns(user_id, request_id) values (p_user_id, p_request_id) on conflict do nothing;
  if not found then return false; end if;
  insert into adventure_gm_usage(day, bucket) values (today, 'global') on conflict do nothing;
  update adventure_gm_usage set used = used + 1 where day = today and bucket = 'global' and used < 100;
  if not found then raise exception 'Daily GM service limit reached'; end if;
  insert into adventure_gm_usage(day, bucket) values (today, p_user_id::text) on conflict do nothing;
  update adventure_gm_usage set used = used + 1 where day = today and bucket = p_user_id::text and used < 30;
  if not found then raise exception 'Daily GM user limit reached'; end if;
  return true;
end;
$$;
revoke all on function public.reserve_adventure_gm_turn(uuid, uuid) from public, anon, authenticated;
grant execute on function public.reserve_adventure_gm_turn(uuid, uuid) to service_role;
