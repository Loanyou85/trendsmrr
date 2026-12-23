-- Réglage du coach : « modele » le fait répondre aux abonnés, « ouvert » l'annonce dans l'offre. À ouvrir seulement après un essai réussi.
create table public.reglage_coach (
  id boolean primary key default true check (id),
  modele text, ouvert boolean not null default false
);
alter table public.reglage_coach enable row level security;
revoke all on public.reglage_coach from anon, authenticated;
grant select on public.reglage_coach to anon, authenticated;
create policy "lecture publique" on public.reglage_coach for select to anon, authenticated using (true);
