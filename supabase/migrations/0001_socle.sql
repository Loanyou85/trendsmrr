-- TrendsMRR : socle de données
create table public.projets (
  user_id uuid primary key default auth.uid() references auth.users on delete cascade,
  offre text not null check (char_length(offre) between 1 and 300),
  cible text not null check (char_length(cible) between 1 and 300),
  etape text not null check (etape in ('idee','produit','premiers','croissance')),
  prix numeric(10,2) not null default 0 check (prix >= 0),
  clients integer not null default 0 check (clients >= 0),
  heures integer not null default 5 check (heures between 1 and 80),
  canal text not null check (canal in ('ecrit','video','direct','produit')),
  updated_at timestamptz not null default now()
);

create table public.progression (
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  tache text not null check (char_length(tache) <= 60),
  fait_le timestamptz not null default now(),
  primary key (user_id, tache)
);

create table public.releves (
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  mois date not null check (extract(day from mois) = 1),
  mrr numeric(12,2) not null check (mrr >= 0),
  clients integer not null check (clients >= 0),
  primary key (user_id, mois)
);

create table public.messages_coach (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  role text not null check (role in ('user','assistant')),
  contenu text not null check (char_length(contenu) between 1 and 20000),
  created_at timestamptz not null default now()
);
create index on public.messages_coach (user_id, id desc);

create table public.abonnements (
  id text primary key,
  user_id uuid references auth.users on delete set null,
  email text,
  client_stripe text,
  statut text not null default 'incomplete',
  intervalle text,
  nb_intervalles integer,
  fin_periode timestamptz,
  resiliation_prevue boolean not null default false,
  evenement_le timestamptz
);
create index on public.abonnements (user_id);
create index on public.abonnements (lower(email)) where user_id is null;

create table public.credits (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users on delete cascade,
  source text not null check (source in ('plan','achat')),
  delta integer not null check (delta <> 0),
  session_stripe text unique,
  created_at timestamptz not null default now()
);
create index on public.credits (user_id, source, created_at);

create table public.demandes_connexion (
  id bigint generated always as identity primary key,
  email text not null,
  ip text,
  created_at timestamptz not null default now()
);
create index on public.demandes_connexion (email, created_at);
create index on public.demandes_connexion (ip, created_at);

alter table public.projets enable row level security;
alter table public.progression enable row level security;
alter table public.releves enable row level security;
alter table public.messages_coach enable row level security;
alter table public.abonnements enable row level security;
alter table public.credits enable row level security;
alter table public.demandes_connexion enable row level security;

revoke all on all tables in schema public from anon, authenticated;
grant select, insert, update, delete on public.projets, public.progression, public.releves to authenticated;
grant select, insert, delete on public.messages_coach to authenticated;
grant select on public.abonnements, public.credits to authenticated;
grant all on all tables in schema public to service_role;

create policy "son projet" on public.projets for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "sa progression" on public.progression for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "ses releves" on public.releves for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "ses messages" on public.messages_coach for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
-- L'adresse est vérifiée par le code de connexion : un achat fait sans compte se rattache donc par e-mail.
create policy "son abonnement" on public.abonnements for select to authenticated
  using (user_id = (select auth.uid())
    or (user_id is null and lower(email) = lower((select auth.jwt()) ->> 'email')));
create policy "ses credits" on public.credits for select to authenticated
  using (user_id = (select auth.uid()));

-- Abonné : actif, ou retard de paiement que Stripe relance encore.
create function public.est_abonne() returns boolean
language sql stable security invoker set search_path = '' as $$
  select exists (select 1 from public.abonnements where statut in ('active','trialing','past_due'));
$$;

create function public.solde_credits() returns table (inclus integer, achetes integer)
language sql stable security invoker set search_path = '' as $$
  select
    case when public.est_abonne() then greatest(0, 250 + coalesce((
      select sum(delta) from public.credits
      where source = 'plan' and created_at >= date_trunc('month', now())), 0))::int else 0 end,
    coalesce((select sum(delta) from public.credits where source = 'achat'), 0)::int;
$$;

create function public.depenser_credit() returns boolean
language plpgsql security definer set search_path = '' as $$
declare
  moi uuid := auth.uid();
  abonne boolean;
  utilises integer;
  achetes integer;
begin
  if moi is null then return false; end if;
  perform pg_advisory_xact_lock(hashtextextended(moi::text, 0));
  select exists (select 1 from public.abonnements a
    where a.statut in ('active','trialing','past_due')
      and (a.user_id = moi or (a.user_id is null and lower(a.email) = lower(auth.jwt() ->> 'email'))))
    into abonne;
  if not abonne then return false; end if;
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

-- Réservé au webhook Stripe. Les événements peuvent arriver dans le désordre :
-- chaque appel ne remplit que ce qu'il connaît, et un état plus ancien n'écrase jamais un plus récent.
create function public.stripe_abonnement(
  p_id text, p_client text, p_statut text, p_intervalle text, p_nb integer,
  p_fin timestamptz, p_resiliation boolean, p_evenement timestamptz) returns void
language sql security definer set search_path = '' as $$
  insert into public.abonnements as a
    (id, client_stripe, statut, intervalle, nb_intervalles, fin_periode, resiliation_prevue, evenement_le)
  values (p_id, p_client, p_statut, p_intervalle, p_nb, p_fin, p_resiliation, p_evenement)
  on conflict (id) do update set
    client_stripe = excluded.client_stripe, statut = excluded.statut, intervalle = excluded.intervalle,
    nb_intervalles = excluded.nb_intervalles, fin_periode = excluded.fin_periode,
    resiliation_prevue = excluded.resiliation_prevue, evenement_le = excluded.evenement_le
  where a.evenement_le is null or a.evenement_le <= excluded.evenement_le;
$$;

create function public.stripe_rattacher(p_id text, p_client text, p_user uuid, p_email text) returns void
language sql security definer set search_path = '' as $$
  insert into public.abonnements as a (id, client_stripe, user_id, email)
  values (p_id, p_client, (select id from auth.users where id = p_user), p_email)
  on conflict (id) do update set
    user_id = coalesce(a.user_id, excluded.user_id), email = coalesce(a.email, excluded.email),
    client_stripe = coalesce(a.client_stripe, excluded.client_stripe);
$$;

create function public.stripe_crediter(p_session text, p_user uuid, p_email text, p_credits integer) returns void
language plpgsql security definer set search_path = '' as $$
declare cible uuid;
begin
  select id into cible from auth.users where id = p_user;
  if cible is null then select id into cible from auth.users where lower(email) = lower(p_email); end if;
  if cible is null then raise exception 'Aucun compte pour la session %', p_session; end if;
  insert into public.credits (user_id, source, delta, session_stripe)
  values (cible, 'achat', p_credits, p_session) on conflict (session_stripe) do nothing;
end $$;

-- Limite les envois de codes : 1/min et 5/h par adresse, 20/h par IP.
create function public.autoriser_connexion(p_email text, p_ip text) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  perform pg_advisory_xact_lock(hashtextextended(p_email, 1));
  delete from public.demandes_connexion where created_at < now() - interval '1 day';
  if exists (select 1 from public.demandes_connexion where email = p_email and created_at > now() - interval '1 minute')
    or (select count(*) from public.demandes_connexion where email = p_email and created_at > now() - interval '1 hour') >= 5
    or (p_ip is not null and (select count(*) from public.demandes_connexion where ip = p_ip and created_at > now() - interval '1 hour') >= 20)
  then return false; end if;
  insert into public.demandes_connexion (email, ip) values (p_email, p_ip);
  return true;
end $$;

-- Secrets du webhook et de l'envoi d'e-mails, chiffrés dans Vault.
create function public.lire_secret(p_nom text) returns text
language sql stable security definer set search_path = '' as $$
  select decrypted_secret from vault.decrypted_secrets where name = p_nom and p_nom like 'trendsmrr_%';
$$;

revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function public.est_abonne(), public.solde_credits(), public.depenser_credit() to authenticated;
grant execute on all functions in schema public to service_role;
