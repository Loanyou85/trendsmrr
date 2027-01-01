-- Trois offres (starter, pro, max), plusieurs SaaS par compte, et un connecteur qui se branche avant de payer.
alter table public.abonnements add column offre text check (offre in ('starter','pro','max'));
-- L'étude des concurrents et le plan de contenu suivent le SaaS ouvert.
alter table public.projets add column etude jsonb check (etude is null or pg_column_size(etude) < 400000);

-- Les SaaS mis de côté. Celui qui est ouvert reste dans projets, progression et releves.
create table public.saas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  nom text not null check (char_length(nom) between 1 and 160),
  contenu jsonb not null,
  range_le timestamptz not null default now()
);
create index on public.saas (user_id, range_le desc);
alter table public.saas enable row level security;
revoke all on public.saas from anon, authenticated;
grant all on public.saas to service_role;
grant select (id, user_id, nom, range_le), delete on public.saas to authenticated;
create policy "ses saas" on public.saas for select to authenticated using (user_id = (select auth.uid()));
create policy "supprimer un saas" on public.saas for delete to authenticated using (user_id = (select auth.uid()));

-- L'offre d'un compte, ou null. Un accès offert ouvre tout. Un abonnement sans offre date d'avant : il vaut « pro ».
create function public.offre_compte(p_user uuid, p_email text) returns text
language sql stable security definer set search_path = '' as $$
  select case when p_user is null then null when exists (select 1 from public.acces where email = lower(p_email)) then 'max' else (
    select coalesce(a.offre, 'pro') from public.abonnements a where a.statut in ('active','trialing','past_due')
      and (a.user_id = p_user or (a.user_id is null and lower(a.email) = lower(p_email)))
    order by array_position(array['starter','pro','max'], coalesce(a.offre, 'pro')) desc limit 1) end;
$$;
create function public.mon_offre() returns text
language sql stable security definer set search_path = '' as $$ select public.offre_compte(auth.uid(), auth.jwt() ->> 'email') $$;
create function public.connecteur_offre(p_user uuid) returns text
language sql stable security definer set search_path = '' as $$ select public.offre_compte(u.id, u.email) from auth.users u where u.id = p_user $$;

-- Brancher Claude ne demande plus d'avoir payé. Sans offre, connecteur_lire ne rend toujours rien d'autre que « abonne: false ».
create or replace function public.connecteur_autoriser(p_client text, p_retour text, p_defi text, p_nom text) returns text
language plpgsql security definer set search_path = '' as $$
declare code text := public.connecteur_secret();
begin
  if auth.uid() is null then return null; end if;
  delete from public.connecteur_codes where expire < now() or user_id = auth.uid();
  insert into public.connecteur_codes (empreinte, user_id, client, retour, defi, nom)
  values (public.connecteur_empreinte(code), auth.uid(), p_client, p_retour, p_defi, p_nom);
  return code;
end $$;

create or replace function public.connecteur_lire(p_jeton text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare moi uuid := public.connecteur_membre(p_jeton); forfait text;
begin
  if moi is null then return null; end if;
  update public.connecteur_acces set vu_le = now() where jeton = public.connecteur_empreinte(p_jeton) and (vu_le is null or vu_le < now() - interval '1 minute');
  forfait := public.connecteur_offre(moi);
  if forfait is null then return jsonb_build_object('abonne', false); end if;
  return jsonb_build_object('abonne', true, 'offre', forfait,
    'projet', (select to_jsonb(p) - 'user_id' - 'updated_at' from public.projets p where p.user_id = moi),
    'autres', (select coalesce(jsonb_agg(jsonb_build_object('id', id, 'nom', nom) order by range_le desc), '[]') from public.saas where user_id = moi),
    'faites', (select coalesce(jsonb_agg(tache order by fait_le), '[]') from public.progression where user_id = moi),
    'releves', (select coalesce(jsonb_agg(jsonb_build_object('mois', mois, 'mrr', mrr, 'clients', clients) order by mois), '[]')
      from (select * from public.releves where user_id = moi order by mois desc limit 12) x));
end $$;

-- Une autre idée repart d'un chantier vide, sans l'étude de l'ancienne.
create or replace function public.connecteur_projet(p_jeton text, p jsonb, p_neuf boolean) returns boolean
language plpgsql security definer set search_path = '' as $$
declare moi uuid := public.connecteur_membre(p_jeton);
begin
  if moi is null or not public.connecteur_abonne(moi) then return false; end if;
  insert into public.projets as x (user_id, offre, cible, etape, prix, clients, heures, canal, frein, objectif, idee, profil, updated_at)
  values (moi, p->>'offre', p->>'cible', p->>'etape', (p->>'prix')::numeric, (p->>'clients')::int, (p->>'heures')::int, p->>'canal', p->>'frein', (p->>'objectif')::int, p->>'idee', p->'profil', now())
  on conflict (user_id) do update set offre = excluded.offre, cible = excluded.cible, etape = excluded.etape, prix = excluded.prix, clients = excluded.clients,
    heures = excluded.heures, canal = excluded.canal, frein = excluded.frein, objectif = excluded.objectif, idee = excluded.idee, profil = excluded.profil,
    etude = case when p_neuf then null else x.etude end, updated_at = now();
  if p_neuf then delete from public.progression where user_id = moi and tache like 'chantier-%'; end if;
  return true;
end $$;

-- Range le SaaS ouvert, puis en ouvre un autre (p_id) ou repart de zéro (p_id null). Rend « ok », « limite » ou « absent ».
create function public.saas_changer(p_user uuid, p_nom text, p_id uuid) returns text
language plpgsql security definer set search_path = '' as $$
declare
  choisi boolean; cible public.saas;
  forfait text := public.connecteur_offre(p_user);
  plafond integer := case forfait when 'starter' then 1 when 'pro' then 3 end;
begin
  if forfait is null then return 'ferme'; end if;
  perform pg_advisory_xact_lock(hashtextextended('saas' || p_user::text, 0));
  choisi := exists (select 1 from public.projets where user_id = p_user) and exists (select 1 from public.progression where user_id = p_user and tache = 'creer-1');
  if p_id is null then
    if plafond is not null and (select count(*) from public.saas where user_id = p_user) + choisi::int + 1 > plafond then return 'limite'; end if;
  else
    delete from public.saas where id = p_id and user_id = p_user returning * into cible;
    if cible.id is null then return 'absent'; end if;
  end if;
  -- Un brouillon sans idée choisie ne se garde pas.
  if choisi then
    insert into public.saas (user_id, nom, contenu) select p_user, left(coalesce(nullif(trim(p_nom), ''), 'Mon SaaS'), 160), jsonb_build_object(
      'projet', to_jsonb(p) - 'user_id',
      'faites', (select coalesce(jsonb_agg(jsonb_build_object('tache', tache, 'fait_le', fait_le)), '[]') from public.progression where user_id = p_user),
      'releves', (select coalesce(jsonb_agg(jsonb_build_object('mois', mois, 'mrr', mrr, 'clients', clients)), '[]') from public.releves where user_id = p_user))
      from public.projets p where p.user_id = p_user;
  end if;
  delete from public.projets where user_id = p_user;
  delete from public.progression where user_id = p_user;
  delete from public.releves where user_id = p_user;
  if cible.id is not null then
    insert into public.projets select (jsonb_populate_record(null::public.projets, cible.contenu->'projet' || jsonb_build_object('user_id', p_user))).*;
    insert into public.progression (user_id, tache, fait_le) select p_user, x.tache, x.fait_le from jsonb_to_recordset(cible.contenu->'faites') as x(tache text, fait_le timestamptz);
    insert into public.releves (user_id, mois, mrr, clients) select p_user, x.mois, x.mrr, x.clients from jsonb_to_recordset(cible.contenu->'releves') as x(mois date, mrr numeric, clients integer);
  end if;
  return 'ok';
end $$;
create function public.connecteur_saas(p_jeton text, p_nom text, p_id uuid) returns text
language sql security definer set search_path = '' as $$ select public.saas_changer(public.connecteur_membre(p_jeton), p_nom, p_id) $$;
create function public.mon_saas(p_nom text, p_id uuid) returns text
language sql security definer set search_path = '' as $$ select public.saas_changer(auth.uid(), p_nom, p_id) $$;

-- L'étude et le plan de contenu : réservés à l'offre Max.
create function public.connecteur_etude(p_jeton text, p jsonb) returns boolean
language plpgsql security definer set search_path = '' as $$
declare moi uuid := public.connecteur_membre(p_jeton);
begin
  if moi is null or public.connecteur_offre(moi) is distinct from 'max' or jsonb_typeof(p) is distinct from 'object' then return false; end if;
  update public.projets set etude = coalesce(etude, '{}') || p, updated_at = now() where user_id = moi;
  return found;
end $$;

-- L'offre vient du prix Stripe. Le paramètre a une valeur par défaut : l'ancienne version du webhook marche encore.
drop function public.stripe_abonnement(text, text, text, text, integer, timestamptz, boolean, timestamptz);
create function public.stripe_abonnement(
  p_id text, p_client text, p_statut text, p_intervalle text, p_nb integer,
  p_fin timestamptz, p_resiliation boolean, p_evenement timestamptz, p_offre text default null) returns void
language sql security definer set search_path = '' as $$
  insert into public.abonnements as a
    (id, client_stripe, statut, intervalle, nb_intervalles, fin_periode, resiliation_prevue, evenement_le, offre)
  values (p_id, p_client, p_statut, p_intervalle, p_nb, p_fin, p_resiliation, p_evenement, p_offre)
  on conflict (id) do update set
    client_stripe = excluded.client_stripe, statut = excluded.statut, intervalle = excluded.intervalle,
    nb_intervalles = excluded.nb_intervalles, fin_periode = excluded.fin_periode,
    resiliation_prevue = excluded.resiliation_prevue, evenement_le = excluded.evenement_le, offre = coalesce(excluded.offre, a.offre)
  where a.evenement_le is null or a.evenement_le < excluded.evenement_le
    or (a.evenement_le = excluded.evenement_le and excluded.statut <> 'incomplete');
$$;

create or replace function public.admin_tableau() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.est_admin() then raise exception 'Accès refusé'; end if;
  return jsonb_build_object(
    'comptes', (select count(*) from auth.users),
    'plans', (select count(*) from public.projets),
    'branches', (select count(distinct user_id) from public.connecteur_acces),
    'abonnes', (select count(*) from public.abonnements where statut in ('active','trialing','past_due')),
    'offerts', (select coalesce(jsonb_agg(jsonb_build_object('email', email, 'role', role) order by created_at desc), '[]') from public.acces),
    'clients', (select coalesce(jsonb_agg(c), '[]') from (
      select u.email, u.created_at::date as inscrit, p.offre, a.statut, a.intervalle, a.nb_intervalles as nb, a.offre as forfait,
        exists (select 1 from public.connecteur_acces k where k.user_id = u.id) as branche
      from auth.users u left join public.projets p on p.user_id = u.id
      left join lateral (select * from public.abonnements x where x.user_id = u.id or (x.user_id is null and lower(x.email) = lower(u.email))
        order by x.evenement_le desc nulls last limit 1) a on true
      order by u.created_at desc limit 200) c));
end $$;

revoke execute on function public.offre_compte(uuid, text), public.mon_offre(), public.connecteur_offre(uuid), public.saas_changer(uuid, text, uuid),
  public.connecteur_saas(text, text, uuid), public.mon_saas(text, uuid), public.connecteur_etude(text, jsonb),
  public.stripe_abonnement(text, text, text, text, integer, timestamptz, boolean, timestamptz, text) from public, anon, authenticated;
grant execute on function public.mon_offre(), public.mon_saas(text, uuid) to authenticated;
grant execute on function public.connecteur_saas(text, text, uuid), public.connecteur_etude(text, jsonb) to anon;
grant execute on function public.stripe_abonnement(text, text, text, text, integer, timestamptz, boolean, timestamptz, text) to service_role;
