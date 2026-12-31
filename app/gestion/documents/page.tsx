import type { Metadata } from 'next';
import Form from 'next/form';
import { nouveauDocument } from '../actions';
import { ListeDocuments } from '@/components/liste-documents';
import { aRelancer } from '@/lib/format';
import { documentsComplets } from '@/lib/gestion';
import { STATUTS } from '@/lib/types';

export const metadata: Metadata = { title: 'Devis et proformas' };

export default async function Documents({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const p = await searchParams, q = String(p.q ?? '').toLowerCase().trim(), statut = String(p.statut ?? ''), type = String(p.type ?? '');
  const docs = await documentsComplets();
  const liste = docs.filter((d) => (!type || d.type === type) && (!statut || (statut === 'relance' ? aRelancer(d) : d.statut === statut)) && `${d.numero} ${d.client_nom} ${d.chantier}`.toLowerCase().includes(q));
  return (
    <>
      <div className="titre"><h1>Devis et proformas</h1><form action={nouveauDocument} className="rang"><button className="or" name="type" value="devis">Nouveau devis</button><button name="type" value="proforma">Nouvelle proforma</button></form></div>
      <Form action="/gestion/documents" className="filtres">
        <label>Rechercher<input type="search" name="q" defaultValue={q} placeholder="Client, numéro, chantier" /></label>
        <label>Type<select name="type" defaultValue={type}><option value="">Tous</option><option value="devis">Devis</option><option value="proforma">Proformas</option></select></label>
        <label>Statut<select name="statut" defaultValue={statut}><option value="">Tous</option><option value="relance">À relancer</option>{Object.entries(STATUTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        <button>Filtrer</button>
      </Form>
      {liste.length ? <ListeDocuments liste={liste} /> : <p className="vide">{docs.length ? 'Aucun document ne correspond à cette recherche.' : 'Aucun devis pour le moment.'}</p>}
    </>
  );
}
