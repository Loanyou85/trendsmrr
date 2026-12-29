-- Alertes : les appareils de l'administrateur à prévenir quand une visite commence.
create table public.alertes (
  endpoint text primary key check (endpoint ~ '^https://' and length(endpoint) <= 1000),
  p256dh text not null check (length(p256dh) <= 200),
  auth text not null check (length(auth) <= 100),
  user_id uuid not null references auth.users on delete cascade,
  created_at timestamptz not null default now()
);
create index on public.alertes (user_id);
create table public.alertes_etat (id boolean primary key default true check (id), derniere timestamptz not null default '-infinity');
insert into public.alertes_etat default values;
alter table public.alertes enable row level security;
alter table public.alertes_etat enable row level security;
revoke all on public.alertes, public.alertes_etat from anon, authenticated;
grant all on public.alertes, public.alertes_etat to service_role;

create function public.admin_alerte(p_endpoint text, p_p256dh text, p_auth text, p_activer boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.est_admin() then raise exception 'Accès refusé'; end if;
  if p_activer then
    insert into public.alertes (endpoint, p256dh, auth, user_id) values (p_endpoint, p_p256dh, p_auth, auth.uid())
      on conflict (endpoint) do update set p256dh = excluded.p256dh, auth = excluded.auth, user_id = excluded.user_id;
  else
    delete from public.alertes where endpoint = p_endpoint;
  end if;
end $$;

-- Rend de quoi prévenir, ou null. Une alerte par minute au plus, et seulement pour une visite qui vient de donner signe de vie.
create function public.reclamer_alerte(p_visite uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v public.passages;
begin
  select * into v from public.passages where visite = p_visite and etape = 'present' and vu_le > now() - interval '1 minute';
  if not found or not exists (select 1 from public.alertes) then return null; end if;
  update public.alertes_etat set derniere = now() where derniere < now() - interval '1 minute';
  if not found then return null; end if;
  return jsonb_build_object('appareil', v.appareil, 'source', v.source, 'en_ligne',
    (select count(distinct p.visite) from public.passages p where p.vu_le > now() - interval '5 minutes'
      and exists (select 1 from public.passages q where q.visite = p.visite and q.etape = 'present')));
end $$;

-- Garde la paire de clés d'envoi créée par la fonction « alerte ». La première écrite gagne.
create function public.garder_cles_alerte(p_cles text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform pg_advisory_xact_lock(hashtext('trendsmrr_alertes'));
  if not exists (select 1 from vault.secrets where name = 'trendsmrr_alertes') then
    perform vault.create_secret(p_cles, 'trendsmrr_alertes');
  end if;
end $$;

revoke all on function public.admin_alerte(text, text, text, boolean), public.reclamer_alerte(uuid), public.garder_cles_alerte(text) from public, anon, authenticated;
grant execute on function public.admin_alerte(text, text, text, boolean) to authenticated;
grant execute on function public.reclamer_alerte(uuid), public.garder_cles_alerte(text) to service_role;
