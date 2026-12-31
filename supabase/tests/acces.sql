\set ON_ERROR_STOP on
insert into private.acces values ('patron@exemple.dz');
insert into auth.users values ('00000000-0000-0000-0000-000000000001', 'Patron@exemple.dz', now(), null),
  ('00000000-0000-0000-0000-000000000002', 'intrus@exemple.dz', now(), null),
  ('00000000-0000-0000-0000-000000000003', 'patron@exemple.dz', null, null);
create function pg_temp.refuse(q text) returns void language plpgsql as $$
declare ok boolean := false; begin
  begin execute q; exception when insufficient_privilege or check_violation then ok := true; end;
  assert ok, 'aurait dû être refusé : ' || q;
end $$;
do $$ begin assert (select count(*) from private.membres) = 1, 'un seul membre attendu'; end $$;

-- Le patron crée, numérote, modifie.
set role authenticated; set test.uid = '00000000-0000-0000-0000-000000000001';
do $$ declare a uuid; b uuid; d jsonb := '{"type":"devis","statut":"brouillon","date":"2027-01-02","valable_jusqu_au":"2027-01-17","client_nom":"Client","client_telephone":"","client_adresse":"","client_nif":"","chantier":"Salon","delai":"","notes":"","remise":"0","tva_pct":"0","acompte_pct":"40"}'; l jsonb := '[{"designation":"Peinture","unite":"m²","quantite":"70","prix":"550","cout":"300"}]';
begin
  a := public.enregistrer_document(d, l); b := public.enregistrer_document(d, l);
  assert (select array_agg(numero order by numero) from public.documents) = array['D-2027-001','D-2027-002'], 'numéros';
  assert public.document_partage((select jeton from public.documents where id = a)) is null, 'un brouillon ne se partage pas';
  perform public.enregistrer_document(d || jsonb_build_object('id', a, 'statut', 'envoye'), l || l);
  assert (select count(*) from public.lignes where document_id = a) = 2, 'lignes remplacées';
  assert (select numero from public.documents where id = a) = 'D-2027-001', 'numéro stable';
  perform set_config('test.jeton', (select jeton::text from public.documents where id = a), false);
  insert into public.realisations (slug, titre, publie) values ('visible', 'Visible', true), ('cachee', 'Cachée', false);
end $$;

-- Un compte connecté mais non membre ne voit rien.
set test.uid = '00000000-0000-0000-0000-000000000002';
do $$ begin
  assert (select count(*) from public.documents) + (select count(*) from public.clients) + (select count(*) from public.entreprise) = 0, 'intrus';
  perform pg_temp.refuse('insert into public.clients (nom) values (''x'')');
  perform pg_temp.refuse('select * from private.membres');
end $$;

-- Le public : réalisations publiées, demande de devis et lien secret seulement.
set role anon; set test.uid = '';
do $$ declare p jsonb := public.document_partage(current_setting('test.jeton')::uuid); begin
  assert (select array_agg(slug) from public.realisations) = array['visible'], 'réalisations';
  assert (select nom from public.entreprise) is not null, 'nom public';
  perform pg_temp.refuse('select rib from public.entreprise');
  perform pg_temp.refuse('select * from public.documents');
  perform pg_temp.refuse('select * from public.demandes');
  perform pg_temp.refuse('insert into public.demandes (commune, travaux, statut) values (''Kouba'', ''{Peinture}'', ''devis'')');
  perform pg_temp.refuse('insert into public.demandes (commune, travaux) values ('''', ''{Peinture}'')');
  insert into public.demandes (commune, travaux) values ('Kouba', '{Peinture}');
  assert p->'document'->>'numero' = 'D-2027-001' and jsonb_array_length(p->'lignes') = 2, 'partage';
  assert p::text not like '%cout%' and p::text not like '%jeton%', 'le coût ne doit pas sortir';
  assert public.document_partage(gen_random_uuid()) is null, 'jeton inconnu';
end $$;
reset role;
\echo Tous les controles passent.
