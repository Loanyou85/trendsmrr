-- Connecteur Claude : le membre autorise Claude depuis son compte, et Claude agit ensuite avec un jeton.
-- Seules les empreintes des codes et des jetons sont gardées. Les fonctions ouvertes à « anon » exigent toutes un code ou un jeton valide.
create table public.connecteur_codes (
  empreinte text primary key,
  user_id uuid not null references auth.users on delete cascade,
  client text not null check (char_length(client) <= 200),
  retour text not null check (char_length(retour) <= 500),
  defi text not null check (defi ~ '^[A-Za-z0-9_-]{43}$'),
  nom text not null check (char_length(nom) between 1 and 60),
  expire timestamptz not null default now() + interval '5 minutes'
);
create index on public.connecteur_codes (user_id);
create table public.connecteur_acces (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  client text not null,
  nom text not null,
  jeton text not null unique,
  jeton_expire timestamptz not null,
  relance text not null unique,
  relance_avant text unique,
  relance_le timestamptz not null default now(),
  relance_expire timestamptz not null,
  cree_le timestamptz not null default now(),
  vu_le timestamptz
);
create index on public.connecteur_acces (user_id);
alter table public.connecteur_codes enable row level security;
alter table public.connecteur_acces enable row level security;
revoke all on public.connecteur_codes, public.connecteur_acces from anon, authenticated;
grant all on public.connecteur_codes, public.connecteur_acces to service_role;
-- Le membre voit et coupe ses connexions, sans jamais lire les empreintes.
grant select (id, user_id, nom, cree_le, vu_le), delete on public.connecteur_acces to authenticated;
create policy "ses connexions" on public.connecteur_acces for select to authenticated using (user_id = (select auth.uid()));
create policy "couper une connexion" on public.connecteur_acces for delete to authenticated using (user_id = (select auth.uid()));

create function public.connecteur_empreinte(p text) returns text
language sql immutable set search_path = '' as $$ select encode(sha256(convert_to(p, 'UTF8')), 'hex') $$;
create function public.connecteur_secret() returns text
language sql volatile set search_path = '' as $$ select 'tm_' || encode(extensions.gen_random_bytes(32), 'hex') $$;
-- Même règle que est_abonne(), pour un compte désigné par son jeton.
create function public.connecteur_abonne(p_user uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from auth.users u where u.id = p_user and (
    exists (select 1 from public.acces x where x.email = lower(u.email))
    or exists (select 1 from public.abonnements a where a.statut in ('active','trialing','past_due')
      and (a.user_id = u.id or (a.user_id is null and lower(a.email) = lower(u.email))))));
$$;

-- Étape 1 : le membre connecté et abonné accepte. Rend un code à usage unique, valable cinq minutes.
create function public.connecteur_autoriser(p_client text, p_retour text, p_defi text, p_nom text) returns text
language plpgsql security definer set search_path = '' as $$
declare code text := public.connecteur_secret();
begin
  if auth.uid() is null or not public.est_abonne() then return null; end if;
  delete from public.connecteur_codes where expire < now() or user_id = auth.uid();
  insert into public.connecteur_codes (empreinte, user_id, client, retour, defi, nom)
  values (public.connecteur_empreinte(code), auth.uid(), p_client, p_retour, p_defi, p_nom);
  return code;
end $$;

-- Étape 2 : le code et sa preuve (PKCE S256) deviennent un jeton d'une heure et une relance de 90 jours.
create function public.connecteur_echanger(p_code text, p_client text, p_retour text, p_preuve text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare c public.connecteur_codes; j text := public.connecteur_secret(); r text := public.connecteur_secret();
begin
  delete from public.connecteur_codes where empreinte = public.connecteur_empreinte(p_code) returning * into c;
  if c.user_id is null or c.expire < now() or c.client is distinct from p_client or c.retour is distinct from p_retour
    or c.defi is distinct from rtrim(translate(encode(sha256(convert_to(p_preuve, 'UTF8')), 'base64'), '+/', '-_'), '=') then return null; end if;
  delete from public.connecteur_acces where relance_expire < now();
  insert into public.connecteur_acces (user_id, client, nom, jeton, jeton_expire, relance, relance_expire)
  values (c.user_id, c.client, c.nom, public.connecteur_empreinte(j), now() + interval '1 hour', public.connecteur_empreinte(r), now() + interval '90 days');
  return jsonb_build_object('jeton', j, 'relance', r);
end $$;

-- La relance change à chaque usage. L'ancienne reste admise une minute (réponse perdue en route) ; plus tard, c'est une copie : on coupe.
create function public.connecteur_relancer(p_relance text, p_client text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare a public.connecteur_acces; e text := public.connecteur_empreinte(p_relance); j text := public.connecteur_secret(); r text := public.connecteur_secret();
begin
  select * into a from public.connecteur_acces where (relance = e or relance_avant = e) and client = p_client for update;
  if a.id is null or a.relance_expire < now() then return null; end if;
  if a.relance <> e and a.relance_le < now() - interval '1 minute' then delete from public.connecteur_acces where id = a.id; return null; end if;
  update public.connecteur_acces set jeton = public.connecteur_empreinte(j), jeton_expire = now() + interval '1 hour',
    relance = public.connecteur_empreinte(r), relance_avant = e, relance_le = now(), relance_expire = now() + interval '90 days' where id = a.id;
  return jsonb_build_object('jeton', j, 'relance', r);
end $$;

create function public.connecteur_membre(p_jeton text) returns uuid
language sql stable security definer set search_path = '' as $$
  select user_id from public.connecteur_acces where jeton = public.connecteur_empreinte(p_jeton) and jeton_expire > now();
$$;

-- Ce que Claude lit. null : jeton refusé. Sans abonnement, rien d'autre que « abonne: false ».
create function public.connecteur_lire(p_jeton text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare moi uuid := public.connecteur_membre(p_jeton);
begin
  if moi is null then return null; end if;
  update public.connecteur_acces set vu_le = now() where jeton = public.connecteur_empreinte(p_jeton) and (vu_le is null or vu_le < now() - interval '1 minute');
  if not public.connecteur_abonne(moi) then return jsonb_build_object('abonne', false); end if;
  return jsonb_build_object('abonne', true,
    'projet', (select to_jsonb(p) - 'user_id' - 'updated_at' from public.projets p where p.user_id = moi),
    'faites', (select coalesce(jsonb_agg(tache order by fait_le), '[]') from public.progression where user_id = moi),
    'releves', (select coalesce(jsonb_agg(jsonb_build_object('mois', mois, 'mrr', mrr, 'clients', clients) order by mois), '[]')
      from (select * from public.releves where user_id = moi order by mois desc limit 12) x));
end $$;

-- p_neuf : une autre idée repart d'un chantier vide.
create function public.connecteur_projet(p_jeton text, p jsonb, p_neuf boolean) returns boolean
language plpgsql security definer set search_path = '' as $$
declare moi uuid := public.connecteur_membre(p_jeton);
begin
  if moi is null or not public.connecteur_abonne(moi) then return false; end if;
  insert into public.projets as x (user_id, offre, cible, etape, prix, clients, heures, canal, frein, objectif, idee, profil, updated_at)
  values (moi, p->>'offre', p->>'cible', p->>'etape', (p->>'prix')::numeric, (p->>'clients')::int, (p->>'heures')::int, p->>'canal', p->>'frein', (p->>'objectif')::int, p->>'idee', p->'profil', now())
  on conflict (user_id) do update set offre = excluded.offre, cible = excluded.cible, etape = excluded.etape, prix = excluded.prix, clients = excluded.clients,
    heures = excluded.heures, canal = excluded.canal, frein = excluded.frein, objectif = excluded.objectif, idee = excluded.idee, profil = excluded.profil, updated_at = now();
  if p_neuf then delete from public.progression where user_id = moi and tache like 'chantier-%'; end if;
  return true;
end $$;

create function public.connecteur_cocher(p_jeton text, p_tache text, p_fait boolean) returns boolean
language plpgsql security definer set search_path = '' as $$
declare moi uuid := public.connecteur_membre(p_jeton);
begin
  if moi is null or not public.connecteur_abonne(moi) or p_tache !~ '^[a-z]{2,20}-[0-9]{1,2}$' then return false; end if;
  if p_fait then insert into public.progression (user_id, tache) values (moi, p_tache) on conflict do nothing;
  else delete from public.progression where user_id = moi and tache = p_tache; end if;
  return true;
end $$;

create function public.connecteur_releve(p_jeton text, p_mois date, p_mrr numeric, p_clients integer) returns boolean
language plpgsql security definer set search_path = '' as $$
declare moi uuid := public.connecteur_membre(p_jeton);
begin
  if moi is null or not public.connecteur_abonne(moi) then return false; end if;
  insert into public.releves (user_id, mois, mrr, clients) values (moi, p_mois, p_mrr, p_clients)
  on conflict (user_id, mois) do update set mrr = excluded.mrr, clients = excluded.clients;
  return true;
end $$;

revoke execute on function public.connecteur_empreinte(text), public.connecteur_secret(), public.connecteur_abonne(uuid), public.connecteur_membre(text),
  public.connecteur_autoriser(text, text, text, text), public.connecteur_echanger(text, text, text, text), public.connecteur_relancer(text, text),
  public.connecteur_lire(text), public.connecteur_projet(text, jsonb, boolean), public.connecteur_cocher(text, text, boolean), public.connecteur_releve(text, date, numeric, integer)
  from public, anon, authenticated;
grant execute on function public.connecteur_autoriser(text, text, text, text) to authenticated;
grant execute on function public.connecteur_echanger(text, text, text, text), public.connecteur_relancer(text, text), public.connecteur_lire(text),
  public.connecteur_projet(text, jsonb, boolean), public.connecteur_cocher(text, text, boolean), public.connecteur_releve(text, date, numeric, integer) to anon;
