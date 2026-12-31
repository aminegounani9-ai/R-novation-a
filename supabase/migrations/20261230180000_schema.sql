-- Schéma de l'application de rénovation.
-- Accès : seuls les membres (private.membres) gèrent les données ;
-- le public lit les réalisations publiées et envoie des demandes de devis.
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to anon, authenticated;

-- Adresses autorisées à devenir membres. À remplir une fois, voir README.
create table private.acces (email text primary key check (email = lower(email)));
create table private.membres (user_id uuid primary key references auth.users on delete cascade);
create table private.compteurs (type text, annee int, dernier int not null, primary key (type, annee));
alter table private.acces enable row level security;
alter table private.membres enable row level security;
alter table private.compteurs enable row level security;

create function private.ajouter_membre() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.email_confirmed_at is not null
     and exists (select 1 from private.acces a where a.email = lower(new.email)) then
    insert into private.membres values (new.id) on conflict do nothing;
  end if;
  return new;
end $$;
revoke all on function private.ajouter_membre() from public;
create trigger ajouter_membre after insert or update of email_confirmed_at on auth.users
  for each row execute function private.ajouter_membre();

create function private.est_membre() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from private.membres where user_id = (select auth.uid()))
$$;
revoke all on function private.est_membre() from public;
grant execute on function private.est_membre() to authenticated;

create table public.entreprise (
  id int primary key default 1 check (id = 1),
  nom text not null default 'Votre entreprise', activite text not null default 'Rénovation d''appartements',
  adresse text not null default '', ville text not null default '', telephone text not null default '',
  whatsapp text not null default '', email text not null default '',
  rc text not null default '', nif text not null default '', nis text not null default '',
  ai text not null default '', rib text not null default '',
  validite_jours int not null default 15 check (validite_jours between 1 and 365),
  acompte_pct numeric(5,2) not null default 40 check (acompte_pct between 0 and 100),
  tva_pct numeric(4,2) not null default 0 check (tva_pct in (0, 9, 19)),
  conditions text not null default ''
);
insert into public.entreprise default values;

create table public.clients (
  id uuid primary key default gen_random_uuid(),
  nom text not null check (length(trim(nom)) between 1 and 200),
  telephone text not null default '', email text not null default '', adresse text not null default '',
  nif text not null default '', source text not null default '', notes text not null default '',
  cree_le timestamptz not null default now()
);

create table public.prestations (
  id uuid primary key default gen_random_uuid(),
  designation text not null, unite text not null default 'm²',
  prix numeric(14,2) not null default 0 check (prix >= 0), cout numeric(14,2) check (cout >= 0),
  cree_le timestamptz not null default now()
);
-- Prix moyens relevés sur Bricoram en décembre 2026, à remplacer par les vôtres.
insert into public.prestations (designation, unite, prix) values
  ('Enduit de lissage', 'm²', 300), ('Peinture simple', 'm²', 550),
  ('Pose de placoplâtre BA13 simple', 'm²', 700), ('Faux plafond BA13', 'm²', 2000),
  ('Pose de spot LED', 'pièce', 700), ('Installation de prise de courant', 'pièce', 1000),
  ('Pose d''interrupteur', 'pièce', 1000), ('Faïence et carrelage standard', 'm²', 1200);

create table public.documents (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('devis', 'proforma')),
  numero text not null unique,
  statut text not null default 'brouillon' check (statut in ('brouillon', 'envoye', 'accepte', 'termine', 'refuse')),
  date date not null default current_date, valable_jusqu_au date not null default current_date + 15,
  envoye_le date,
  client_id uuid references public.clients on delete set null,
  client_nom text not null default '', client_telephone text not null default '',
  client_adresse text not null default '', client_nif text not null default '',
  chantier text not null default '', delai text not null default '', notes text not null default '',
  remise numeric(14,2) not null default 0 check (remise >= 0),
  tva_pct numeric(4,2) not null default 0 check (tva_pct in (0, 9, 19)),
  acompte_pct numeric(5,2) not null default 0 check (acompte_pct between 0 and 100),
  source_id uuid references public.documents on delete set null,
  jeton uuid not null unique default gen_random_uuid(),
  cree_le timestamptz not null default now()
);
create index on public.documents (client_id);
create index on public.documents (source_id);

create table public.lignes (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references public.documents on delete cascade,
  position int not null, designation text not null default '', unite text not null default 'm²',
  quantite numeric(12,3) not null default 0 check (quantite >= 0),
  prix numeric(14,2) not null default 0 check (prix >= 0), cout numeric(14,2) check (cout >= 0)
);
create index on public.lignes (document_id, position);

create table public.paiements (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references public.documents on delete cascade,
  montant numeric(14,2) not null check (montant > 0), date date not null default current_date,
  mode text not null default 'Espèces'
);
create index on public.paiements (document_id);

create table public.demandes (
  id uuid primary key default gen_random_uuid(),
  nom text not null default '' check (length(nom) <= 120),
  telephone text not null default '' check (length(telephone) <= 40),
  commune text not null check (length(trim(commune)) between 1 and 120),
  travaux text[] not null check (cardinality(travaux) between 1 and 8 and length(array_to_string(travaux, ',')) <= 400),
  surface text not null default '' check (length(surface) <= 20),
  debut text not null default '' check (length(debut) <= 60),
  message text not null default '' check (length(message) <= 2000),
  statut text not null default 'nouvelle' check (statut in ('nouvelle', 'contactee', 'visite', 'devis', 'perdue')),
  cree_le timestamptz not null default now()
);

create table public.realisations (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  titre text not null check (length(trim(titre)) between 1 and 140),
  description text not null default '', ville text not null default '', surface text not null default '',
  duree text not null default '', travaux text[] not null default '{}',
  publie boolean not null default false, cree_le timestamptz not null default now()
);
create table public.photos (
  id uuid primary key default gen_random_uuid(),
  realisation_id uuid not null references public.realisations on delete cascade,
  chemin text not null unique, moment text not null default 'apres' check (moment in ('avant', 'pendant', 'apres')),
  cree_le timestamptz not null default now()
);
create index on public.photos (realisation_id);

-- Numérotation D-2027-001 / P-2027-001, sans doublon même en simultané.
create function private.numeroter() returns trigger
language plpgsql security definer set search_path = '' as $$
declare a int := extract(year from new.date); n int;
begin
  insert into private.compteurs as c values (new.type, a, 1)
    on conflict (type, annee) do update set dernier = c.dernier + 1 returning dernier into n;
  new.numero := (case new.type when 'devis' then 'D-' else 'P-' end) || a || '-' || lpad(n::text, greatest(3, length(n::text)), '0');
  return new;
end $$;
revoke all on function private.numeroter() from public;
create trigger numeroter before insert on public.documents for each row execute function private.numeroter();

-- Enregistre un document et ses lignes en une seule opération.
create function public.enregistrer_document(d jsonb, l jsonb) returns uuid
language plpgsql security invoker set search_path = '' as $$
declare i uuid := nullif(d->>'id', '')::uuid;
begin
  if i is null then
    insert into public.documents (type, numero, date, source_id)
      values (d->>'type', '', (d->>'date')::date, nullif(d->>'source_id', '')::uuid) returning id into i;
  end if;
  update public.documents set
    statut = d->>'statut', date = (d->>'date')::date, valable_jusqu_au = (d->>'valable_jusqu_au')::date,
    envoye_le = case when d->>'statut' = 'brouillon' then null else coalesce(envoye_le, current_date) end,
    client_id = nullif(d->>'client_id', '')::uuid, client_nom = d->>'client_nom',
    client_telephone = d->>'client_telephone', client_adresse = d->>'client_adresse', client_nif = d->>'client_nif',
    chantier = d->>'chantier', delai = d->>'delai', notes = d->>'notes', remise = (d->>'remise')::numeric,
    tva_pct = (d->>'tva_pct')::numeric, acompte_pct = (d->>'acompte_pct')::numeric
  where id = i;
  if not found then raise exception 'document introuvable'; end if;
  delete from public.lignes where document_id = i;
  insert into public.lignes (document_id, position, designation, unite, quantite, prix, cout)
    select i, o, x->>'designation', x->>'unite', (x->>'quantite')::numeric, (x->>'prix')::numeric, (x->>'cout')::numeric
    from jsonb_array_elements(l) with ordinality t(x, o);
  return i;
end $$;
revoke all on function public.enregistrer_document(jsonb, jsonb) from public, anon;
grant execute on function public.enregistrer_document(jsonb, jsonb) to authenticated;

-- Lien client : le jeton secret ouvre un seul document, sans coût, marge ni paiement.
create function private.document_partage(j uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'document', to_jsonb(d) - 'id' - 'client_id' - 'source_id' - 'jeton' - 'cree_le' - 'envoye_le',
    'lignes', coalesce((select jsonb_agg(jsonb_build_object('designation', x.designation, 'unite', x.unite,
      'quantite', x.quantite, 'prix', x.prix) order by x.position) from public.lignes x where x.document_id = d.id), '[]'),
    'entreprise', (select to_jsonb(e) - 'id' from public.entreprise e))
  from public.documents d where d.jeton = j and d.statut <> 'brouillon'
$$;
revoke all on function private.document_partage(uuid) from public;
grant execute on function private.document_partage(uuid) to anon, authenticated;
create function public.document_partage(j uuid) returns jsonb
language sql stable security invoker set search_path = '' as $$ select private.document_partage(j) $$;
revoke all on function public.document_partage(uuid) from public;
grant execute on function public.document_partage(uuid) to anon, authenticated;

-- Droits
do $$ declare t text; begin
  foreach t in array array['entreprise','clients','prestations','documents','lignes','paiements','demandes','realisations','photos'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('create policy membres on public.%I for all to authenticated using ((select private.est_membre())) with check ((select private.est_membre()))', t);
  end loop;
end $$;
revoke insert, delete on public.entreprise from authenticated;
grant select (nom, activite, ville, telephone, whatsapp, email) on public.entreprise to anon;
create policy public_lit on public.entreprise for select to anon using (true);
grant select on public.realisations, public.photos to anon;
create policy public_lit on public.realisations for select to anon using (publie);
create policy public_lit on public.photos for select to anon
  using (exists (select 1 from public.realisations r where r.id = realisation_id and r.publie));
grant insert (nom, telephone, commune, travaux, surface, debut, message) on public.demandes to anon;
create policy public_envoie on public.demandes for insert to anon with check (statut = 'nouvelle');
