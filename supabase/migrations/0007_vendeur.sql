-- Identité légale affichée sur les pages publiques. Une seule ligne, remplie à la main : elle n'est jamais écrite dans le dépôt.
create table public.vendeur (
  id boolean primary key default true check (id),
  nom text, statut text, adresse text, immatriculation text
);
alter table public.vendeur enable row level security;
revoke all on public.vendeur from anon, authenticated;
grant select on public.vendeur to anon, authenticated;
create policy "lecture publique" on public.vendeur for select to anon, authenticated using (true);
