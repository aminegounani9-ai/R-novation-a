-- Photos des réalisations : lecture publique, écriture réservée aux membres.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('photos', 'photos', true, 8388608, array['image/jpeg', 'image/png', 'image/webp']);
create policy "membres lisent" on storage.objects for select to authenticated
  using (bucket_id = 'photos' and (select private.est_membre()));
create policy "membres ajoutent" on storage.objects for insert to authenticated
  with check (bucket_id = 'photos' and (select private.est_membre()));
create policy "membres suppriment" on storage.objects for delete to authenticated
  using (bucket_id = 'photos' and (select private.est_membre()));
