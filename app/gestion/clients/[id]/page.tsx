import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { nouveauDocument, nouveauMetre, supprimerClient } from '../../actions';
import { Confirmer } from '@/components/confirmer';
import { FicheClient } from '@/components/fiche-client';
import { ListeDocuments } from '@/components/liste-documents';
import { documentsComplets } from '@/lib/gestion';
import { lire, membre } from '@/lib/supabase';
import type { Client } from '@/lib/types';

export const metadata: Metadata = { title: 'Client' };

export default async function PageClient({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { db } = await membre();
  const c = lire<Client | null>(await db.from('clients').select('*').eq('id', id).maybeSingle());
  if (!c) notFound();
  const docs = await documentsComplets(id);
  return (
    <>
      <div className="titre"><h1 dir="auto">{c.nom}</h1><div className="rang"><form action={nouveauDocument}><input type="hidden" name="client" value={id} /><button className="or">Nouveau devis</button></form><form action={nouveauMetre}><input type="hidden" name="client" value={id} /><button>Métré et plan</button></form><Confirmer question="Supprimer ce client ? Ses devis seront gardés." action={supprimerClient.bind(null, id)} /></div></div>
      <FicheClient c={c} />
      <h2>Documents</h2>{docs.length ? <ListeDocuments liste={docs} /> : <p className="vide">Aucun document pour ce client.</p>}
    </>
  );
}
