\set ON_ERROR_STOP on
reset role;
update private.acces set role = 'admin' where email = 'patron@exemple.dz';
insert into auth.users (id, email, email_confirmed_at) values ('00000000-0000-0000-0000-000000000004', 'Ouvrier@exemple.dz', now());

-- Un membre simple ne gère pas les utilisateurs.
insert into private.acces (email) values ('aide@exemple.dz');
insert into auth.users (id, email, email_confirmed_at) values ('00000000-0000-0000-0000-000000000005', 'aide@exemple.dz', now());
set role authenticated; set test.uid = '00000000-0000-0000-0000-000000000005';
do $$ begin
  assert private.est_membre(), 'aide est membre';
  assert not public.suis_admin(), 'aide n''est pas admin';
  perform pg_temp.refuse($q$select public.ajouter_utilisateur('x@exemple.dz', '', 'membre')$q$);
  perform pg_temp.refuse($q$select * from public.utilisateurs()$q$);
  perform pg_temp.refuse($q$select public.retirer_utilisateur('patron@exemple.dz')$q$);
end $$;

-- Le propriétaire ajoute un compte déjà confirmé : accès immédiat.
set test.uid = '00000000-0000-0000-0000-000000000001';
do $$ begin
  assert public.suis_admin(), 'patron admin';
  perform public.ajouter_utilisateur(' OUVRIER@exemple.dz ', 'Karim', 'membre');
  assert (select actif from public.utilisateurs() where email = 'ouvrier@exemple.dz'), 'ouvrier actif';
  perform pg_temp.refuse($q$select public.ajouter_utilisateur('pas-une-adresse', '', 'membre')$q$);
  perform pg_temp.refuse($q$select public.retirer_utilisateur('patron@exemple.dz')$q$);
  perform public.retirer_utilisateur('aide@exemple.dz');
  assert not exists (select 1 from public.utilisateurs() where email = 'aide@exemple.dz'), 'aide retiré';
end $$;

-- Retiré : plus aucun accès aux données.
set test.uid = '00000000-0000-0000-0000-000000000005';
do $$ begin
  assert not private.est_membre(), 'aide n''est plus membre';
  assert (select count(*) from public.documents) = 0, 'aide ne voit plus rien';
end $$;
set test.uid = '00000000-0000-0000-0000-000000000004';
do $$ begin assert (select count(*) from public.documents) > 0, 'ouvrier voit les documents'; end $$;
reset role;

-- Métrés : réservés aux membres.
set role authenticated; set test.uid = '00000000-0000-0000-0000-000000000001';
insert into public.metres (nom, pieces) values ('Appartement F3', '[{"nom":"Salon","longueur":5,"largeur":4,"hauteur":2.8}]');
set test.uid = '00000000-0000-0000-0000-000000000002';
do $$ begin assert (select count(*) from public.metres) = 0, 'intrus ne voit pas les métrés'; perform pg_temp.refuse($q$insert into public.metres (nom) values ('x')$q$); end $$;
set role anon; set test.uid = '';
do $$ begin perform pg_temp.refuse('select * from public.metres'); end $$;
reset role;
