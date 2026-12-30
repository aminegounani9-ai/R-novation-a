'use client';

import { useEffect, useRef, useState, useTransition } from 'react';
import { enregistrerDocument, type SaisieDocument, type SaisieLigne } from '@/app/gestion/actions';
import type { Etat } from '@/app/actions';
import { lireNombre, marge, totaux } from '@/lib/calcul';
import { da, dateFr, lienWhatsApp } from '@/lib/format';
import { STATUTS, UNITES, type Client, type Doc, type Entreprise, type Ligne, type Prestation } from '@/lib/types';
import { BoutonPdf } from './bouton-pdf';

type LigneLocale = SaisieLigne & { cle: number };
const t = (n: number | null) => (n === null ? '' : String(n).replace('.', ','));

export function Editeur({ doc, lignes, clients, prestations, site, entreprise }: {
  doc: Doc; lignes: Ligne[]; clients: Client[]; prestations: Prestation[]; site: string; entreprise: Entreprise;
}) {
  const [d, setD] = useState<SaisieDocument>({ ...doc, remise: t(doc.remise), acompte_pct: t(doc.acompte_pct) });
  const suivante = useRef(lignes.length);
  const [l, setL] = useState<LigneLocale[]>(lignes.map((x, cle) => ({ cle, designation: x.designation, unite: x.unite, quantite: t(x.quantite), prix: t(x.prix), cout: t(x.cout) })));
  const [modifie, setModifie] = useState(false);
  const [etat, setEtat] = useState<Etat>(null);
  const [attente, demarrer] = useTransition();
  const version = useRef(0);

  useEffect(() => {
    if (!modifie) return;
    const garde = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener('beforeunload', garde);
    return () => removeEventListener('beforeunload', garde);
  }, [modifie]);

  const touche = () => { version.current++; setModifie(true); setEtat(null); };
  const champ = (k: 'client_nom' | 'client_telephone' | 'client_adresse' | 'client_nif' | 'chantier' | 'delai' | 'notes' | 'date' | 'valable_jusqu_au' | 'remise' | 'acompte_pct') =>
    ({ value: d[k], onChange: (e: { target: { value: string } }) => { setD({ ...d, [k]: e.target.value }); touche(); } });
  const ligne = (cle: number, k: keyof SaisieLigne) =>
    ({ value: l.find((x) => x.cle === cle)![k], onChange: (e: { target: { value: string } }) => { setL(l.map((x) => (x.cle === cle ? { ...x, [k]: e.target.value } : x))); touche(); } });

  const chiffres = l.map((x) => ({ designation: x.designation, unite: x.unite, quantite: lireNombre(x.quantite) ?? 0, prix: lireNombre(x.prix) ?? 0, cout: lireNombre(x.cout) }));
  const tot = totaux({ remise: lireNombre(d.remise) ?? 0, tva_pct: d.tva_pct, acompte_pct: lireNombre(d.acompte_pct) ?? 0 }, chiffres);
  const m = marge(tot.ht, chiffres);

  function ajouter(id: string) {
    const p = prestations.find((x) => x.id === id);
    setL([...l, { cle: suivante.current++, designation: p?.designation ?? '', unite: p?.unite ?? 'm²', quantite: p?.unite === 'forfait' ? '1' : '', prix: t(p?.prix ?? null), cout: t(p?.cout ?? null) }]);
    touche();
  }
  function choisirClient(id: string) {
    const c = clients.find((x) => x.id === id);
    setD({ ...d, client_id: c?.id ?? null, client_nom: c?.nom ?? '', client_telephone: c?.telephone ?? '', client_adresse: c?.adresse ?? '', client_nif: c?.nif ?? '' });
    touche();
  }
  const enregistrer = () => demarrer(async () => {
    const v = version.current;
    try {
      const r = await enregistrerDocument(d, l.map(({ cle: _, ...x }) => x));
      setEtat(r);
      if (r?.ok && v === version.current) setModifie(false);
    } catch { setEtat({ erreur: "L'enregistrement a échoué. Vérifiez la connexion et réessayez." }); }
  });

  const mot = d.type === 'devis' ? 'devis' : 'facture proforma', pret = !modifie && d.statut !== 'brouillon';
  const message = `Bonjour ${d.client_nom}, voici votre ${mot} ${doc.numero}${d.chantier ? ` pour : ${d.chantier}` : ''}.\nTotal : ${da(tot.ttc)}, valable jusqu'au ${dateFr(d.valable_jusqu_au)}.\n${site}/p/${doc.jeton}\n${entreprise.nom}`;
  return (
    <div className="editeur">
      <div className="grille">
        <label>Statut<select value={d.statut} onChange={(e) => { setD({ ...d, statut: e.target.value as Doc['statut'] }); touche(); }}>{Object.entries(STATUTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        <label>Date<input type="date" {...champ('date')} /></label>
        <label>Valable jusqu'au<input type="date" {...champ('valable_jusqu_au')} /></label>
      </div>
      <h2>Client</h2>
      {clients.length > 0 && <label className="seul">Client enregistré<select value={d.client_id ?? ''} onChange={(e) => choisirClient(e.target.value)}><option value="">Saisie libre</option>{clients.map((c) => <option key={c.id} value={c.id}>{c.nom}</option>)}</select></label>}
      <div className="grille">
        <label>Nom ou société<input {...champ('client_nom')} /></label><label>Téléphone<input type="tel" {...champ('client_telephone')} /></label>
        <label>Adresse<input {...champ('client_adresse')} /></label><label>NIF (si entreprise)<input {...champ('client_nif')} /></label>
        <label>Chantier<input placeholder="Salon et couloir, F3" {...champ('chantier')} /></label><label>Durée des travaux<input placeholder="10 jours" {...champ('delai')} /></label>
      </div>
      <h2>Travaux</h2>
      {l.map((x, i) => (
        <fieldset className="ligne" key={x.cle}><legend className="cache">Ligne {i + 1}</legend>
          <label className="large">Désignation<textarea rows={1} {...ligne(x.cle, 'designation')} /></label>
          <label>Quantité<input inputMode="decimal" {...ligne(x.cle, 'quantite')} /></label>
          <label>Unité<select {...ligne(x.cle, 'unite')}>{[...new Set([...UNITES, x.unite])].map((u) => <option key={u}>{u}</option>)}</select></label>
          <label>Prix client (DA)<input inputMode="decimal" {...ligne(x.cle, 'prix')} /></label>
          <label>Votre coût (DA)<input inputMode="decimal" {...ligne(x.cle, 'cout')} /></label>
          <div className="fin"><b>{da(chiffres[i].quantite * chiffres[i].prix)}</b><button type="button" className="danger" onClick={() => { setL(l.filter((y) => y.cle !== x.cle)); touche(); }} aria-label={`Supprimer la ligne ${i + 1}`}>Supprimer</button></div>
        </fieldset>
      ))}
      <label className="seul">Ajouter une prestation<select value="" onChange={(e) => ajouter(e.target.value)}><option value="" disabled>Choisir dans vos prix</option>{prestations.map((p) => <option key={p.id} value={p.id}>{p.designation}, {da(p.prix)}/{p.unite}</option>)}<option value="libre">Ligne vide</option></select></label>
      <h2>Conditions</h2>
      <div className="grille">
        <label>Remise (DA)<input inputMode="decimal" {...champ('remise')} /></label>
        <label>TVA<select value={d.tva_pct} onChange={(e) => { setD({ ...d, tva_pct: Number(e.target.value) }); touche(); }}><option value={0}>Sans TVA</option><option value={9}>9 %</option><option value={19}>19 %</option></select></label>
        <label>Acompte (%)<input inputMode="decimal" {...champ('acompte_pct')} /></label>
      </div>
      <label>Remarques visibles par le client<textarea rows={3} placeholder="Ce qui n'est pas compris, marques des matériaux" {...champ('notes')} /></label>
      <div className="totaux">
        {tot.remise > 0 && <p><span>Total des travaux</span><span>{da(tot.brut)}</span></p>}{tot.remise > 0 && <p><span>Remise</span><span>{da(-tot.remise)}</span></p>}
        {tot.tva > 0 && <p><span>TVA {d.tva_pct} %</span><span>{da(tot.tva)}</span></p>}
        <p className="grand"><span>Total à payer</span><span>{da(tot.ttc)}</span></p>
        {tot.acompte > 0 && <p><span>Acompte</span><span>{da(tot.acompte)}</span></p>}
        <p className="marge"><span>{m === null ? 'Indiquez votre coût sur chaque ligne pour voir la marge.' : 'Marge prévue, visible par vous seul'}</span>{m !== null && <span>{da(m)}{tot.ht > 0 && ` (${Math.round((m / tot.ht) * 100)} %)`}</span>}</p>
      </div>
      <div className="barre-action">
        <button type="button" className="or" onClick={enregistrer} disabled={attente || !modifie}>{attente ? 'Enregistrement…' : modifie ? 'Enregistrer' : 'Enregistré'}</button>
        {!modifie && <BoutonPdf partage={{ document: { ...doc, ...d, remise: lireNombre(d.remise) ?? 0, acompte_pct: lireNombre(d.acompte_pct) ?? 0 }, lignes: chiffres, entreprise }} />}
        {pret && <a className="btn" href={lienWhatsApp(d.client_telephone, message)} target="_blank" rel="noopener">WhatsApp</a>}
        {pret && <a className="btn" href={`/p/${doc.jeton}`} target="_blank">Page client</a>}
        <p role="status" className={etat?.erreur ? 'erreur' : 'note'}>{etat?.erreur ?? (!modifie && d.statut === 'brouillon' ? 'Passez le statut à « Envoyé » et enregistrez pour obtenir le lien du client.' : '')}</p>
      </div>
    </div>
  );
}
