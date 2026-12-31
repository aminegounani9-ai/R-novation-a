-- Page publique réglable depuis l'application : textes, vidéo, photo, chiffres, avis, sections.
create table public.site (
  id int primary key default 1 check (id = 1),
  contenu jsonb not null default '{}'::jsonb check (jsonb_typeof(contenu) = 'object' and pg_column_size(contenu) < 60000),
  modifie_le timestamptz not null default now()
);
insert into public.site default values;
alter table public.site enable row level security;
grant select on public.site to anon, authenticated;
grant update (contenu, modifie_le) on public.site to authenticated;
create policy "tout le monde lit" on public.site for select to anon, authenticated using (true);
create policy "membres modifient" on public.site for update to authenticated
  using ((select private.est_membre())) with check ((select private.est_membre()));

-- Vidéos et photos du site (lecture publique, envoi réservé aux membres).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('medias', 'medias', true, 52428800, array['video/mp4', 'video/webm', 'video/quicktime', 'image/jpeg', 'image/png', 'image/webp'])
  on conflict (id) do nothing;
create policy "membres envoient des medias" on storage.objects for insert to authenticated
  with check (bucket_id = 'medias' and (select private.est_membre()));
create policy "membres lisent les medias" on storage.objects for select to authenticated
  using (bucket_id = 'medias' and (select private.est_membre()));
create policy "membres suppriment des medias" on storage.objects for delete to authenticated
  using (bucket_id = 'medias' and (select private.est_membre()));
