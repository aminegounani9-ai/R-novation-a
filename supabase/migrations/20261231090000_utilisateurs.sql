-- Utilisateurs : le propriétaire (rôle admin) ajoute et retire les accès depuis l'application.
alter table private.acces
  add column nom text not null default '',
  add column role text not null default 'membre' check (role in ('admin', 'membre')),
  add column ajoute_le timestamptz not null default now();

-- Propriétaire de l'application.
insert into private.acces (email, role) values ('gnnamine@gmail.com', 'admin')
  on conflict (email) do update set role = 'admin';

-- Un membre reste membre tant que son adresse est autorisée.
create or replace function private.est_membre() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from private.membres m join auth.users u on u.id = m.user_id
    join private.acces a on a.email = lower(u.email) where m.user_id = (select auth.uid()))
$$;

create function private.est_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from private.membres m join auth.users u on u.id = m.user_id
    join private.acces a on a.email = lower(u.email) where m.user_id = (select auth.uid()) and a.role = 'admin')
$$;
revoke all on function private.est_admin() from public;
grant execute on function private.est_admin() to authenticated;

create function public.suis_admin() returns boolean
language sql stable security invoker set search_path = '' as $$ select private.est_admin() $$;
revoke all on function public.suis_admin() from public, anon;
grant execute on function public.suis_admin() to authenticated;

create function public.utilisateurs() returns table (email text, nom text, role text, ajoute_le timestamptz, actif boolean, vu_le timestamptz)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not private.est_admin() then raise exception 'Réservé au propriétaire' using errcode = '42501'; end if;
  return query select a.email, a.nom, a.role, a.ajoute_le, m.user_id is not null, u.last_sign_in_at
    from private.acces a left join auth.users u on lower(u.email) = a.email
    left join private.membres m on m.user_id = u.id
    order by a.role, a.ajoute_le;
end $$;

create function public.ajouter_utilisateur(p_email text, p_nom text, p_role text) returns void
language plpgsql security definer set search_path = '' as $$
declare e text := lower(trim(p_email));
begin
  if not private.est_admin() then raise exception 'Réservé au propriétaire' using errcode = '42501'; end if;
  if e !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'Adresse e-mail invalide' using errcode = '23514'; end if;
  if p_role not in ('admin', 'membre') then raise exception 'Rôle inconnu' using errcode = '23514'; end if;
  insert into private.acces (email, nom, role) values (e, coalesce(trim(p_nom), ''), p_role)
    on conflict (email) do update set nom = excluded.nom, role = excluded.role;
  -- Compte déjà créé et confirmé : l'accès est immédiat.
  insert into private.membres select u.id from auth.users u
    where lower(u.email) = e and u.email_confirmed_at is not null on conflict do nothing;
end $$;

create function public.retirer_utilisateur(p_email text) returns void
language plpgsql security definer set search_path = '' as $$
declare e text := lower(trim(p_email));
begin
  if not private.est_admin() then raise exception 'Réservé au propriétaire' using errcode = '42501'; end if;
  if e = (select lower(u.email) from auth.users u where u.id = (select auth.uid())) then
    raise exception 'Vous ne pouvez pas retirer votre propre accès' using errcode = '23514';
  end if;
  delete from private.membres m using auth.users u where u.id = m.user_id and lower(u.email) = e;
  delete from private.acces where email = e;
end $$;

revoke all on function public.utilisateurs(), public.ajouter_utilisateur(text, text, text), public.retirer_utilisateur(text) from public, anon;
grant execute on function public.utilisateurs(), public.ajouter_utilisateur(text, text, text), public.retirer_utilisateur(text) to authenticated;
