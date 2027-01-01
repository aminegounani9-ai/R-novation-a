import Link from 'next/link';
import { nouveauDocument } from './actions';
import { ListeDocuments } from '@/components/liste-documents';
import { totaux } from '@/lib/calcul';
import { aRelancer, aujourdhui, da } from '@/lib/format';
import { documentsComplets, tousPaiements } from '@/lib/gestion';
import { membre } from '@/lib/supabase';

export default async function TableauDeBord() {
  const { entreprise } = await membre();
  const [docs, paiements] = await Promise.all([documentsComplets(), tousPaiements()]);
  const paye = new Map<string, number>();
  for (const p of paiements) paye.set(p.document_id, (paye.get(p.document_id) ?? 0) + p.montant);
  const somme = (l: typeof docs) => l.reduce((s, d) => s + totaux(d, d.lignes).ttc, 0);
  const relances = docs.filter(aRelancer), mois = aujourdhui().slice(0, 7);
  // Une proforma tirée d'un devis accepté remplace ce devis : on ne compte le chantier qu'une fois.
  const signes = docs.filter((d) => d.statut === 'accepte' || d.statut === 'termine');
  const remplaces = new Set(signes.map((d) => d.source_id));
  const reste = signes.filter((d) => !remplaces.has(d.id)).reduce((s, d) => s + Math.max(0, totaux(d, d.lignes).ttc - (paye.get(d.id) ?? 0) - (paye.get(d.source_id ?? '') ?? 0)), 0);
  const chiffres = [[da(somme(docs.filter((d) => d.statut === 'envoye'))), 'en attente de réponse'], [String(relances.length), 'à relancer'], [da(reste), 'reste à encaisser'], [da(paiements.filter((p) => p.date.startsWith(mois)).reduce((s, p) => s + p.montant, 0)), 'encaissé ce mois-ci']];
  return (
    <>
      <div className="titre"><h1>Accueil</h1><form action={nouveauDocument} className="rang"><button className="or" name="type" value="devis">Nouveau devis</button><button name="type" value="proforma">Nouvelle proforma</button><Link className="btn" href="/gestion/metres">Métré et plan</Link></form></div>
      {entreprise.nom === 'Votre entreprise' && <p className="avis">Votre nom et vos coordonnées manquent encore sur le site et les PDF. <Link href="/gestion/entreprise">Remplir mon entreprise</Link></p>}
      <dl className="chiffres">{chiffres.map(([a, b]) => <div key={b} className={b === 'reste à encaisser' ? 'fort' : undefined}><dt>{b}</dt><dd>{a}</dd></div>)}</dl>
      {relances.length > 0 && <><h2>À relancer</h2><ListeDocuments liste={relances} /></>}
      <h2>Derniers documents</h2>
      {docs.length ? <ListeDocuments liste={docs.slice(0, 8)} /> : <p className="vide">Aucun devis pour le moment. Créez le premier avec le bouton jaune.</p>}
    </>
  );
}
