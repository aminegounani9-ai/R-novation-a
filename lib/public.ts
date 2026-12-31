import 'server-only';
import { cache } from 'react';
import { clientPublic, configure, lire } from './supabase';
import type { EntreprisePublique, Partage, Photo, Realisation } from './types';
import { CONTENU_DEFAUT, normaliser, type SiteContenu } from './site-contenu';

const DEFAUT: EntreprisePublique = { nom: 'Votre entreprise', activite: "Rénovation d'appartements", ville: '', telephone: '', whatsapp: '', email: '' };

export const entreprisePublique = cache(async (): Promise<EntreprisePublique> => {
  if (!configure) return DEFAUT;
  const r = await clientPublic().from('entreprise').select('nom, activite, ville, telephone, whatsapp, email').maybeSingle();
  return lire<EntreprisePublique | null>(r) ?? DEFAUT;
});

export type RealisationPhotos = Realisation & { photos: Photo[] };

export const realisationsPubliees = cache(async (): Promise<RealisationPhotos[]> => {
  if (!configure) return [];
  const db = clientPublic();
  const [r, p] = await Promise.all([
    db.from('realisations').select('*').eq('publie', true).order('cree_le', { ascending: false }),
    db.from('photos').select('*').order('cree_le'),
  ]);
  const photos = lire<Photo[]>(p);
  return lire<Realisation[]>(r).map((x) => ({ ...x, photos: photos.filter((f) => f.realisation_id === x.id) }));
});

export async function documentPartage(jeton: string): Promise<Partage | null> {
  if (!configure || !/^[0-9a-f-]{36}$/i.test(jeton)) return null;
  return lire<Partage | null>(await clientPublic().rpc('document_partage', { j: jeton }));
}

/** Réglages de la page publique ; valeurs par défaut si la table n'est pas encore installée. */
export const contenuSite = cache(async (): Promise<SiteContenu> => {
  if (!configure) return CONTENU_DEFAUT;
  const r = await clientPublic().from('site').select('contenu').maybeSingle<{ contenu: unknown }>();
  if (r.error) { console.error(`Réglages du site : ${r.error.message}`); return CONTENU_DEFAUT; }
  return normaliser(r.data?.contenu);
});
