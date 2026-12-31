import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { totaux } from '@/lib/calcul';
import { da, dateFr, lienWhatsApp, quantite } from '@/lib/format';
import { montantEnLettres } from '@/lib/lettres';
import { BoutonPdf } from '@/components/bouton-pdf';
import { documentPartage } from '@/lib/public';
import { TITRES } from '@/lib/types';
import './document.css';

export const metadata: Metadata = { title: 'Votre document', robots: { index: false, follow: false } };

export default async function PageClient({ params }: { params: Promise<{ jeton: string }> }) {
  const { jeton } = await params;
  const p = await documentPartage(jeton);
  if (!p) notFound();
  const { document: d, lignes, entreprise: e } = p;
  const t = totaux(d, lignes), taxe = d.tva_pct > 0, tel = e.whatsapp || e.telephone;
  return (
    <main className="doc">
      <header>
        <div><strong>{e.nom}</strong><p>{e.activite}</p><p>{[e.adresse, e.ville].filter(Boolean).join(', ')}</p><p>{e.telephone}</p></div>
        <div><h1>{TITRES[d.type]}</h1><span className="ruban">{d.numero}</span></div>
      </header>
      <div className="actions">
        <BoutonPdf partage={p} className="btn or">Télécharger le PDF</BoutonPdf>
        {tel && <a className="btn" href={lienWhatsApp(tel, `Bonjour, j'ai bien reçu ${d.type === 'devis' ? 'le devis' : 'la proforma'} ${d.numero}. `)} target="_blank" rel="noopener">Répondre sur WhatsApp</a>}
      </div>
      <dl>
        <div><dt>Client</dt><dd><b dir="auto">{d.client_nom}</b><span dir="auto">{d.client_adresse}</span></dd></div>
        <div><dt>Chantier</dt><dd><span dir="auto">{d.chantier || 'À préciser'}</span>{d.delai && <span>Durée : {d.delai}</span>}</dd></div>
        <div><dt>Date</dt><dd>{dateFr(d.date)}<span>Valable jusqu'au <b>{dateFr(d.valable_jusqu_au)}</b></span></dd></div>
      </dl>
      <ul>
        {lignes.map((l, i) => <li key={i}><span dir="auto">{l.designation}</span><b>{da(l.quantite * l.prix)}</b><small>{quantite(l.quantite)} {l.unite} à {da(l.prix)}</small></li>)}
      </ul>
      <section>
        {t.remise > 0 && <><p><span>Total des travaux</span><span>{da(t.brut)}</span></p><p><span>Remise</span><span>{da(-t.remise)}</span></p></>}
        {taxe && <><p><span>Total HT</span><span>{da(t.ht)}</span></p><p><span>TVA {d.tva_pct} %</span><span>{da(t.tva)}</span></p></>}
        <p className="grand"><span>{taxe ? 'Total TTC' : 'Total à payer'}</span><span>{da(t.ttc)}</span></p>
        <small>{montantEnLettres(t.ttc)}{taxe ? ' TTC' : ''}.</small>
      </section>
      <aside>
        <h2>Conditions</h2>
        {!taxe && <p>TVA non facturée.</p>}
        {t.acompte > 0 && <p>Acompte à la commande : {quantite(d.acompte_pct)} %, soit {da(t.acompte)}.</p>}
        {e.rib && <p>Règlement : {e.rib}</p>}
        {d.notes && <p style={{ whiteSpace: 'pre-line' }} dir="auto">{d.notes}</p>}
        <p>{d.type === 'proforma' ? 'Document non comptable, sans valeur de facture.' : 'Devis sans valeur de facture.'}</p>
      </aside>
    </main>
  );
}
