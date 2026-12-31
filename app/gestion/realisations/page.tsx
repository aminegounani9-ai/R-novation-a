import type { Metadata } from 'next';
import Link from 'next/link';
import { FicheRealisation } from '@/components/fiche-realisation';
import { lire, membre } from '@/lib/supabase';
import type { Realisation } from '@/lib/types';

export const metadata: Metadata = { title: 'Réalisations' };

export default async function Realisations() {
  const { db } = await membre();
  const liste = lire<Realisation[]>(await db.from('realisations').select('*').order('cree_le', { ascending: false }));
  return (
    <>
      <div className="titre"><h1>Réalisations</h1></div>
      {liste.length ? <ul className="liste">{liste.map((r) => <li key={r.id}><Link href={`/gestion/realisations/${r.id}`}><b dir="auto">{r.titre}</b><span className={`etat ${r.publie ? 'accepte' : 'brouillon'}`}>{r.publie ? 'Publié' : 'Non publié'}</span><span>{[r.ville, r.surface].filter(Boolean).join(', ')}</span></Link></li>)}</ul> : <p className="vide">Ajoutez vos chantiers terminés : de vraies photos avant et après convainquent mieux que tout le reste.</p>}
      <h2>Nouvelle réalisation</h2><FicheRealisation />
    </>
  );
}
