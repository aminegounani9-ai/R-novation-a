-- Nouveaux métiers : plomberie et climatisation (prix moyens relevés sur Bricoram, déc. 2026, main-d'œuvre seule).
insert into public.prestations (designation, unite, prix)
select v.designation, v.unite, v.prix from (values
  ('Dépannage plomberie (fuite, WC bouché)', 'forfait', 2500), ('Installation de robinet', 'pièce', 1700),
  ('Pose de lavabo', 'pièce', 3500), ('Installation de WC', 'pièce', 3500),
  ('Installation de douche ou baignoire', 'pièce', 4500), ('Installation de chauffe-bain', 'pièce', 3000),
  ('Installation de radiateur', 'pièce', 8000), ('Installation climatiseur 12000 BTU', 'pièce', 5500),
  ('Installation climatiseur 18000 BTU', 'pièce', 7000)
) as v(designation, unite, prix)
where not exists (select 1 from public.prestations p where p.designation = v.designation);
