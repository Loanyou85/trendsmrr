-- Réponses du questionnaire et idée de SaaS retenue.
alter table public.projets
  add column idee text check (char_length(idee) <= 60),
  add column profil jsonb check (profil is null or (jsonb_typeof(profil) = 'object' and pg_column_size(profil) < 4000));
