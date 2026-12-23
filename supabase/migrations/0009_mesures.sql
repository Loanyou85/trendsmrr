-- Passages : la première fois qu'une visite (identifiant au hasard, sans lien avec un compte) atteint une étape.
create table public.passages (
  visite uuid not null,
  etape text not null check (etape ~ '^[a-z]+(:[a-z0-9/_-]{1,80})?$'),
  appareil text not null default 'ordinateur' check (appareil in ('telephone','ordinateur')),
  source text not null default 'direct' check (length(source) between 1 and 60),
  vu_le timestamptz not null default now(),
  primary key (visite, etape)
);
create index on public.passages (vu_le);
alter table public.passages enable row level security;
revoke all on public.passages from anon, authenticated;
grant all on public.passages to service_role;

create function public.noter_passage(p_visite uuid, p_etape text, p_appareil text, p_source text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  -- Garde-fous : le nombre d'étapes d'une visite, puis le total par heure.
  if (select count(*) from public.passages where visite = p_visite) >= 120 then return; end if;
  if (select count(*) from public.passages where vu_le > now() - interval '1 hour') >= 100000 then return; end if;
  insert into public.passages (visite, etape, appareil, source) values (p_visite, p_etape, p_appareil, p_source) on conflict do nothing;
  if random() < 0.002 then delete from public.passages where vu_le < now() - interval '13 months'; end if;
end $$;

-- p_tunnel : les étapes dans l'ordre. Une visite est « arrêtée » à la plus lointaine qu'elle a vue, après 30 minutes sans nouvelle étape.
create function public.admin_mesures(p_jours integer, p_tunnel text[]) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.est_admin() then raise exception 'Accès refusé'; end if;
  return (
    with v as (
      select visite, min(source) as source, min(appareil) as appareil, max(vu_le) as fin
      from public.passages group by visite having min(vu_le) >= now() - make_interval(days => least(greatest(p_jours, 1), 400))
    ), e as (
      select p.visite, p.etape, v.source, v.appareil, v.fin, array_position(p_tunnel, case when p.etape like 'payer:%' then 'payer' else p.etape end) as rang
      from public.passages p join v using (visite)
    ), loin as (
      select visite, max(rang) as rang from e where fin < now() - interval '30 minutes' group by visite having max(rang) is not null
    ), s as (
      select source, count(distinct visite) as visites, count(distinct visite) filter (where etape like 'inscrit:%') as inscrits,
        count(distinct visite) filter (where etape like 'payer:%') as clics, count(distinct visite) filter (where etape = 'paye') as payes
      from e group by source order by 2 desc limit 15
    )
    select jsonb_build_object(
      'visites', (select count(*) from v),
      'telephone', (select count(*) from v where appareil = 'telephone'),
      'etapes', (select coalesce(jsonb_object_agg(etape, n), '{}') from (select etape, count(*) as n from e group by etape) x),
      'payer', (select count(distinct visite) from e where etape like 'payer:%'),
      'arrets', (select coalesce(jsonb_object_agg(p_tunnel[rang], n), '{}') from (select rang, count(*) as n from loin group by rang) x),
      'sources', (select coalesce(jsonb_agg(s), '[]') from s)
    )
  );
end $$;
revoke execute on function public.noter_passage(uuid, text, text, text), public.admin_mesures(integer, text[]) from public, anon, authenticated;
grant execute on function public.noter_passage(uuid, text, text, text) to anon, authenticated, service_role;
grant execute on function public.admin_mesures(integer, text[]) to authenticated, service_role;
