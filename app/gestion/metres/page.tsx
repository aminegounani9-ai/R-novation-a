import type { Metadata } from 'next';
import Link from 'next/link';
import { nouveauMetre } from '../actions';
import { Icone } from '@/components/icones';
import { da, dateFr } from '@/lib/format';
import { surfaces, totalMetre, type Piece } from '@/lib/metre';
import { lire, membre } from '@/lib/supabase';

export const metadata: Metadata = { title: 'Métrés' };
type Ligne = { id: string; nom: string; client_nom: string; pieces: Piece[]; ajustement_pct: number; modifie_le: string; document_id: string | null };

export default async function Metres() {
  const { db } = await membre();
  const [liste, clients] = await Promise.all([
    db.from('metres').select('id, nom, client_nom, pieces, ajustement_pct, modifie_le, document_id').order('modifie_le', { ascending: false }),
    db.from('clients').select('id, nom').order('nom'),
  ]);
  if (liste.error?.code === 'PGRST205' || liste.error?.code === '42P01') return <><div className="titre"><h1>Métrés</h1></div><p className="avis">La base doit d&apos;abord être mise à jour : collez le fichier SQL « metres » dans Supabase, puis rechargez cette page.</p></>;
  const metres = lire<Ligne[]>(liste);
  return (
    <>
      <div className="titre"><div><h1>Métrés</h1><p className="note">Prenez les mesures chez le client, ajustez les prix, puis créez le devis et le plan.</p></div></div>
      <form action={nouveauMetre} className="nouveau-metre">
        <label>Pour quel client ?<select name="client" defaultValue=""><option value="">Sans client pour l&apos;instant</option>{lire<{ id: string; nom: string }[]>(clients).map((c) => <option key={c.id} value={c.id}>{c.nom}</option>)}</select></label>
        <button className="or"><Icone nom="ajout" />Nouveau métré</button>
      </form>
      {metres.length ? (
        <ul className="liste">{metres.map((m) => {
          const sol = m.pieces.reduce((s, p) => s + surfaces(p).sol, 0);
          return <li key={m.id}><Link href={`/gestion/metres/${m.id}`}><b dir="auto">{m.nom || 'Métré'}</b><span className="droite">{da(totalMetre(m.pieces, m.ajustement_pct))}</span><span dir="auto">{[m.client_nom, `${m.pieces.length} pièce${m.pieces.length > 1 ? 's' : ''}`, `${sol.toFixed(1).replace('.', ',')} m²`, dateFr(m.modifie_le)].filter(Boolean).join(', ')}</span>{m.document_id ? <span className="etat accepte">Devis créé</span> : <span className="etat">En cours</span>}</Link></li>;
        })}</ul>
      ) : <p className="vide">Aucun métré. Créez-en un pendant la visite : les surfaces se calculent toutes seules.</p>}
    </>
  );
}
