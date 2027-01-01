-- Métrés : pièces du client avec leurs mesures, travaux et prix ajustés avant le devis.
create table public.metres (
  id uuid primary key default gen_random_uuid(),
  nom text not null default '' check (length(nom) <= 200),
  client_id uuid references public.clients on delete set null,
  client_nom text not null default '' check (length(client_nom) <= 200),
  adresse text not null default '' check (length(adresse) <= 300),
  pieces jsonb not null default '[]'::jsonb check (jsonb_typeof(pieces) = 'array' and pg_column_size(pieces) < 200000),
  ajustement_pct numeric not null default 0 check (ajustement_pct between -50 and 200),
  document_id uuid references public.documents on delete set null,
  cree_le timestamptz not null default now(),
  modifie_le timestamptz not null default now()
);
create index metres_client on public.metres (client_id);
alter table public.metres enable row level security;
revoke all on public.metres from anon, authenticated;
grant select, insert, update, delete on public.metres to authenticated;
create policy membres on public.metres for all to authenticated
  using ((select private.est_membre())) with check ((select private.est_membre()));
