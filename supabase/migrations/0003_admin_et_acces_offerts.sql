-- Administrateur et accès offerts : une liste d'adresses, jamais écrite dans le code (dépôt public).
create table public.acces (
  email text primary key check (email = lower(email) and email like '%_@_%'),
  role text not null check (role in ('admin','offert')),
  created_at timestamptz not null default now()
);
alter table public.acces enable row level security;
revoke all on public.acces from anon, authenticated;
grant all on public.acces to service_role;

create function public.est_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.acces where role = 'admin' and email = lower(auth.jwt() ->> 'email'));
$$;

create or replace function public.est_abonne() returns boolean
language sql stable security definer set search_path = '' as $$
  select auth.uid() is not null and (
    exists (select 1 from public.acces where email = lower(auth.jwt() ->> 'email'))
    or exists (select 1 from public.abonnements a where a.statut in ('active','trialing','past_due')
      and (a.user_id = auth.uid() or (a.user_id is null and lower(a.email) = lower(auth.jwt() ->> 'email')))));
$$;

create or replace function public.depenser_credit() returns boolean
language plpgsql security definer set search_path = '' as $$
declare
  moi uuid := auth.uid();
  utilises integer;
  achetes integer;
begin
  if moi is null or not public.est_abonne() then return false; end if;
  perform pg_advisory_xact_lock(hashtextextended(moi::text, 0));
  select coalesce(-sum(delta), 0) into utilises from public.credits
    where user_id = moi and source = 'plan' and created_at >= date_trunc('month', now());
  if utilises < 250 then
    insert into public.credits (user_id, source, delta) values (moi, 'plan', -1);
    return true;
  end if;
  select coalesce(sum(delta), 0) into achetes from public.credits where user_id = moi and source = 'achat';
  if achetes > 0 then
    insert into public.credits (user_id, source, delta) values (moi, 'achat', -1);
    return true;
  end if;
  return false;
end $$;

create function public.admin_tableau() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.est_admin() then raise exception 'Accès refusé'; end if;
  return jsonb_build_object(
    'comptes', (select count(*) from auth.users),
    'plans', (select count(*) from public.projets),
    'abonnes', (select count(*) from public.abonnements where statut in ('active','trialing','past_due')),
    'offerts', (select coalesce(jsonb_agg(jsonb_build_object('email', email, 'role', role) order by created_at desc), '[]') from public.acces),
    'clients', (select coalesce(jsonb_agg(c), '[]') from (
      select u.email, u.created_at::date as inscrit, p.offre, a.statut, a.intervalle, a.nb_intervalles as nb
      from auth.users u left join public.projets p on p.user_id = u.id
      left join lateral (select * from public.abonnements x where x.user_id = u.id or (x.user_id is null and lower(x.email) = lower(u.email))
        order by x.evenement_le desc nulls last limit 1) a on true
      order by u.created_at desc limit 200) c));
end $$;

create function public.admin_acces(p_email text, p_offrir boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.est_admin() then raise exception 'Accès refusé'; end if;
  if p_offrir then
    insert into public.acces (email, role) values (lower(trim(p_email)), 'offert') on conflict (email) do nothing;
  else
    delete from public.acces where email = lower(trim(p_email)) and role = 'offert';
  end if;
end $$;

revoke execute on function public.est_admin(), public.est_abonne(), public.depenser_credit(), public.admin_tableau(), public.admin_acces(text, boolean) from public, anon;
grant execute on function public.est_admin(), public.est_abonne(), public.depenser_credit(), public.admin_tableau(), public.admin_acces(text, boolean) to authenticated, service_role;
