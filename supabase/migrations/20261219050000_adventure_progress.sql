create table public.adventures (
  id text not null,
  user_id uuid not null references auth.users on delete cascade,
  updated_at bigint not null,
  body jsonb not null,
  primary key (user_id, id),
  check (jsonb_typeof(body) = 'object' and body ? 'id' and body->>'id' = id),
  check (body ? 'updatedAt' and jsonb_typeof(body->'updatedAt') = 'number' and (body->>'updatedAt')::bigint = updated_at),
  check (octet_length(body::text) <= 16777216)
);

alter table public.adventures enable row level security;
revoke all on public.adventures from anon;
grant select, insert, update, delete on public.adventures to authenticated;
create policy "own adventures" on public.adventures for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create function public.guard_adventure_progress_update() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.updated_at < old.updated_at then
    raise exception 'Adventure changed on another device. Retry syncing.';
  end if;
  return new;
end;
$$;
revoke all on function public.guard_adventure_progress_update() from public, anon, authenticated;
create trigger guard_adventure_progress_update before update on public.adventures
  for each row execute function public.guard_adventure_progress_update();
