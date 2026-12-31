import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { supprimerRealisation } from '../../actions';
import { Confirmer } from '@/components/confirmer';
import { FicheRealisation } from '@/components/fiche-realisation';
import { Photos } from '@/components/photos';
import { lire, membre } from '@/lib/supabase';
import type { Photo, Realisation } from '@/lib/types';

export const metadata: Metadata = { title: 'Réalisation' };

export default async function PageRealisation({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { db } = await membre();
  const r = lire<Realisation | null>(await db.from('realisations').select('*').eq('id', id).maybeSingle());
  if (!r) notFound();
  const photos = lire<Photo[]>(await db.from('photos').select('*').eq('realisation_id', id).order('cree_le'));
  return (
    <>
      <div className="titre"><h1 dir="auto">{r.titre}</h1><div className="rang">{r.publie && <Link className="btn" href={`/realisations/${r.slug}`}>Voir sur le site</Link>}<Confirmer question="Supprimer cette réalisation et ses photos ?" action={supprimerRealisation.bind(null, id)} /></div></div>
      <Photos realisation={id} photos={photos} /><FicheRealisation r={r} />
    </>
  );
}
