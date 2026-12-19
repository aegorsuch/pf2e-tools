create or replace function public.guard_adventure_progress_update() returns trigger
language plpgsql set search_path = '' as $$
begin
  if old.body->'deleted' = 'true'::jsonb and new.body->'deleted' is distinct from 'true'::jsonb then
    raise exception 'Adventure was deleted on another device. Retry syncing.';
  end if;
  if new.updated_at < old.updated_at then
    raise exception 'Adventure changed on another device. Retry syncing.';
  end if;
  return new;
end;
$$;
