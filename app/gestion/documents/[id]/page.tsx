import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ajouterPaiement, copierDocument, supprimerDocument, supprimerPaiement } from '../../actions';
import { Confirmer } from '@/components/confirmer';
import { Editeur } from '@/components/editeur';
import { Formulaire } from '@/components/formulaire';
import { totaux } from '@/lib/calcul';
import { aujourdhui, da, dateFr } from '@/lib/format';
import { lire, membre } from '@/lib/supabase';
import { TITRES, type Client, type Doc, type Ligne, type Paiement, type Prestation } from '@/lib/types';

export const metadata: Metadata = { title: 'Document' };

export default async function PageDocument({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { db, entreprise } = await membre();
  const [d, lignes, paiements, clients, prestations] = await Promise.all([
    db.from('documents').select('*').eq('id', id).maybeSingle(), db.from('lignes').select('*').eq('document_id', id).order('position'),
    db.from('paiements').select('*').eq('document_id', id).order('date'), db.from('clients').select('*').order('nom'), db.from('prestations').select('*').order('cree_le').order('designation'),
  ]);
  const doc = lire<Doc | null>(d);
  if (!doc) notFound();
  const l = lire<Ligne[]>(lignes), p = lire<Paiement[]>(paiements), t = totaux(doc, l), paye = p.reduce((s, x) => s + x.montant, 0);
  const source = doc.source_id ? lire<{ id: string; numero: string } | null>(await db.from('documents').select('id, numero').eq('id', doc.source_id).maybeSingle()) : null;
  return (
    <>
      <div className="titre"><div><h1>{TITRES[doc.type]} {doc.numero}</h1>{source && <p className="note">Créé à partir de <Link href={`/gestion/documents/${source.id}`}>{source.numero}</Link></p>}</div>
        <div className="rang">
          <form action={copierDocument} className="rang"><input type="hidden" name="id" value={id} />{doc.type === 'devis' && <button name="type" value="proforma">Convertir en proforma</button>}<button name="type" value={doc.type}>Dupliquer</button></form>
          <Confirmer question={`Supprimer définitivement ${doc.numero} et ses paiements ?`} action={supprimerDocument.bind(null, id)} />
        </div>
      </div>
      <Editeur key={id} doc={doc} lignes={l} clients={lire<Client[]>(clients)} prestations={lire<Prestation[]>(prestations)} site={process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'} entreprise={entreprise.nom} />
      <section><h2>Paiements reçus</h2>
        {p.length > 0 && <><ul className="liste simple">{p.map((x) => <li key={x.id}><b>{da(x.montant)}</b><span>{dateFr(x.date)}, {x.mode}</span><Confirmer question={`Retirer le paiement de ${da(x.montant)} ?`} action={supprimerPaiement.bind(null, x.id)}>Retirer</Confirmer></li>)}</ul><p><b>Reste à payer : {da(Math.max(0, t.ttc - paye))}</b></p></>}
        <Formulaire action={ajouterPaiement} bouton="Ajouter le paiement" vider><input type="hidden" name="document" value={id} /><div className="grille"><label>Montant (DA)<input name="montant" inputMode="decimal" required /></label><label>Date<input type="date" name="date" defaultValue={aujourdhui()} required /></label><label>Mode<select name="mode"><option>Espèces</option><option>Virement</option><option>CCP</option><option>BaridiMob</option><option>Chèque</option></select></label></div></Formulaire>
      </section>
    </>
  );
}
