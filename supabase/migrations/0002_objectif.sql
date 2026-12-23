alter table public.projets
  add column frein text not null default 'monde' check (frein in ('monde','ventes','prix','departs')),
  add column objectif integer not null default 1000 check (objectif between 1 and 1000000);
