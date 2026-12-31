import 'server-only';
import { cache } from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { createServerClient } from '@supabase/ssr';
import { createClient } from '@supabase/supabase-js';
import type { Entreprise } from './types';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
const cle = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? '';
export const configure = Boolean(url && cle);

/** Client lié à la session de la personne connectée. */
export async function clientSession() {
  const boite = await cookies();
  return createServerClient(url, cle, {
    cookies: {
      getAll: () => boite.getAll(),
      setAll: (liste) => {
        // Impossible depuis une page : dans ce cas, proxy.ts a déjà renouvelé la session.
        try { for (const { name, value, options } of liste) boite.set(name, value, options); } catch {}
      },
    },
  });
}

/** Client anonyme pour les pages publiques. */
export const clientPublic = () => createClient(url, cle, { auth: { persistSession: false, autoRefreshToken: false } });

/** Session d'un membre de l'entreprise, sinon renvoi vers la connexion. */
export const membre = cache(async () => {
  if (!configure) redirect('/connexion');
  const db = await clientSession();
  // Trois lectures en même temps : un seul aller-retour vers la base au lieu de trois.
  const [{ data }, r, { data: admin }] = await Promise.all([
    db.auth.getClaims(),
    db.from('entreprise').select('*').maybeSingle<Entreprise>(),
    db.rpc('suis_admin'),
  ]);
  if (!data?.claims) redirect('/connexion');
  if (r.error) throw new Error(`Lecture de l'entreprise : ${r.error.message}`);
  // Les règles de la base ne montrent cette ligne qu'aux membres.
  if (!r.data) redirect('/connexion?refus=1');
  return { db, entreprise: r.data, admin: admin === true, email: String(data.claims.email ?? '').toLowerCase() };
});

/** Résultat d'une requête, ou erreur visible au lieu d'une liste faussement vide. */
export function lire<T>(r: { data: unknown; error: { message: string } | null }): T {
  if (r.error) throw new Error(r.error.message);
  return r.data as T;
}
