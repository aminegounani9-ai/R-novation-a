'use client';

import { useState } from 'react';
import { createBrowserClient } from '@supabase/ssr';
import { lierPhoto, supprimerPhoto } from '@/app/gestion/actions';
import { urlPhoto } from '@/lib/photo';
import type { Photo } from '@/lib/types';
import { Confirmer } from './confirmer';

const MOMENTS = { avant: 'Avant', pendant: 'Pendant', apres: 'Après' };

/** Réduit la photo du téléphone à 1800 px ; l'export en JPEG retire aussi la position GPS. */
async function reduire(f: File): Promise<Blob> {
  const img = await createImageBitmap(f), r = Math.min(1, 1800 / Math.max(img.width, img.height));
  const c = document.createElement('canvas');
  c.width = Math.round(img.width * r); c.height = Math.round(img.height * r);
  c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
  return new Promise((ok, non) => c.toBlob((b) => (b ? ok(b) : non(new Error('image illisible'))), 'image/jpeg', 0.82));
}

export function Photos({ realisation, photos }: { realisation: string; photos: Photo[] }) {
  const [moment, setMoment] = useState<Photo['moment']>('avant');
  const [etat, setEtat] = useState<{ attente?: boolean; texte: string; erreur?: boolean }>({ texte: '' });

  async function envoyer(fichiers: File[]) {
    const db = createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!);
    const rates: string[] = [];
    for (const [i, f] of fichiers.entries()) {
      setEtat({ attente: true, texte: `Envoi de la photo ${i + 1} sur ${fichiers.length}…` });
      const chemin = `${realisation}/${crypto.randomUUID()}.jpg`;
      try {
        const { error } = await db.storage.from('photos').upload(chemin, await reduire(f), { contentType: 'image/jpeg', cacheControl: '31536000' });
        if (error) throw error;
        const r = await lierPhoto(realisation, chemin, moment);
        if (r?.erreur) { await db.storage.from('photos').remove([chemin]); throw new Error(r.erreur); }
      } catch (e) { console.error(e); rates.push(f.name); }
    }
    setEtat(rates.length ? { texte: `Non envoyée : ${rates.join(', ')}. Réessayez avec une photo JPEG ou PNG.`, erreur: true } : { texte: 'Photos ajoutées' });
  }
  return (
    <section>
      <h2>Photos</h2>
      <div className="grille">
        <label>Moment<select value={moment} onChange={(e) => setMoment(e.target.value as Photo['moment'])}>{Object.entries(MOMENTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        <label>Ajouter des photos<input type="file" accept="image/*" multiple disabled={etat.attente} onChange={(e) => { const f = [...(e.target.files ?? [])]; e.target.value = ''; if (f.length) void envoyer(f); }} /></label>
      </div>
      <p role="status" className={etat.erreur ? 'erreur' : 'note'}>{etat.texte}</p>
      <div className="vignettes">{photos.map((p) => <figure key={p.id}><img src={urlPhoto(p.chemin)} alt="" /><figcaption>{MOMENTS[p.moment]} <Confirmer question="Supprimer cette photo ?" action={supprimerPhoto.bind(null, p.id)} /></figcaption></figure>)}</div>
      <p className="note">La première photo « Avant » et la première « Après » forment la comparaison sur le site.</p>
    </section>
  );
}
