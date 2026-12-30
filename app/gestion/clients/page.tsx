import type { Metadata } from 'next';
import Form from 'next/form';
import Link from 'next/link';
import { FicheClient } from '@/components/fiche-client';
import { lire, membre } from '@/lib/supabase';
import type { Client } from '@/lib/types';

export const metadata: Metadata = { title: 'Clients' };

export default async function Clients({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { db } = await membre();
  const q = String((await searchParams).q ?? '').toLowerCase().trim();
  const tous = lire<Client[]>(await db.from('clients').select('*').order('nom'));
  const liste = tous.filter((c) => `${c.nom} ${c.telephone} ${c.adresse}`.toLowerCase().includes(q));
  return (
    <>
      <div className="titre"><h1>Clients</h1></div>
      <details className="ajout"><summary>Ajouter un client</summary><FicheClient /></details>
      {tous.length > 8 && <Form action="/gestion/clients" className="filtres"><label>Rechercher<input type="search" name="q" defaultValue={q} /></label><button>Chercher</button></Form>}
      {liste.length ? <ul className="liste">{liste.map((c) => <li key={c.id}><Link href={`/gestion/clients/${c.id}`}><b dir="auto">{c.nom}</b><span className="droite">{c.telephone}</span><span dir="auto">{c.adresse}</span><span className="droite">{c.source}</span></Link></li>)}</ul> : <p className="vide">{tous.length ? 'Aucun client ne correspond.' : 'Notez ici chaque personne qui vous contacte, même avant la visite.'}</p>}
    </>
  );
}
