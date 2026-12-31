import Link from 'next/link';
import { totaux } from '@/lib/calcul';
import { aRelancer, da, dateFr } from '@/lib/format';
import { STATUTS, type Doc, type Ligne } from '@/lib/types';

export type DocLignes = Doc & { lignes: Ligne[] };

export function ListeDocuments({ liste }: { liste: DocLignes[] }) {
  return (
    <ul className="liste">
      {liste.map((d) => (
        <li key={d.id}><Link href={`/gestion/documents/${d.id}`}>
          <b dir="auto">{d.client_nom || 'Client à préciser'}</b><b className="droite">{da(totaux(d, d.lignes).ttc)}</b>
          <span>{d.numero}, {dateFr(d.date)}{d.chantier && `, ${d.chantier}`}</span>
          <span className={`etat ${aRelancer(d) ? 'relance' : d.statut}`}>{aRelancer(d) ? 'À relancer' : STATUTS[d.statut]}</span>
        </Link></li>
      ))}
    </ul>
  );
}
