'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, useTransition } from 'react';
import { devisDepuisMetre, enregistrerMetre, supprimerMetre, type SaisieMetre } from '@/app/gestion/actions';
import type { Etat } from '@/app/actions';
import { lireNombre } from '@/lib/calcul';
import { da } from '@/lib/format';
import { BASES, baseProposee, chuteProposee, prixAjuste, quantite, surfaces, type Base, type Mur, type Ouverture, type Piece, type Travail } from '@/lib/metre';
import type { Prestation } from '@/lib/types';
import { Confirmer } from './confirmer';
import { Icone } from './icones';
import { Plan } from './plan';

const NOMS = ['Salon', 'Chambre', 'Cuisine', 'Salle de bain', 'Couloir', 'WC', 'Hall'];
const MURS = ['Haut', 'Droite', 'Bas', 'Gauche'];
const virgule = (n: number) => (n ? String(n).replace('.', ',') : '');
const m2 = (n: number) => `${n.toFixed(2).replace('.', ',')}`;

/** Champ numérique qui accepte la virgule et garde la saisie en cours (« 2, »). */
function Nombre({ label, valeur, onChange, suffixe, className }: { label: string; valeur: number; onChange: (n: number) => void; suffixe?: string; className?: string }) {
  const [texte, setTexte] = useState(virgule(valeur));
  const dernier = useRef(valeur);
  useEffect(() => { if (valeur !== dernier.current) { setTexte(virgule(valeur)); dernier.current = valeur; } }, [valeur]);
  return (
    <label className={className}>{label}
      <span className="avec-suffixe">
        <input inputMode="decimal" value={texte} onChange={(e) => { setTexte(e.target.value); const n = e.target.value.trim() === '' ? 0 : lireNombre(e.target.value); if (n !== null) { dernier.current = n; onChange(n); } }} />
        {suffixe && <span aria-hidden="true">{suffixe}</span>}
      </span>
    </label>
  );
}

type Props = { metre: SaisieMetre & { id: string; document_id: string | null }; prestations: Prestation[]; clients: { id: string; nom: string; adresse: string }[]; entreprise: string; date: string };

export function EditeurMetre({ metre, prestations, clients, entreprise, date }: Props) {
  const [m, setM] = useState<SaisieMetre>({ nom: metre.nom, client_id: metre.client_id, client_nom: metre.client_nom, adresse: metre.adresse, pieces: metre.pieces, ajustement_pct: Number(metre.ajustement_pct) || 0 });
  const [ouverte, setOuverte] = useState<string | null>(metre.pieces[0]?.id ?? null);
  const [etat, setEtat] = useState<Etat>(null);
  const [modifie, setModifie] = useState(false);
  const [attente, demarrer] = useTransition();
  const plan = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!modifie) return;
    const avertir = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', avertir);
    return () => window.removeEventListener('beforeunload', avertir);
  }, [modifie]);

  const maj = (p: Partial<SaisieMetre>) => { setM((x) => ({ ...x, ...p })); setModifie(true); setEtat(null); };
  const majPiece = (id: string, p: Partial<Piece>) => maj({ pieces: m.pieces.map((x) => (x.id === id ? { ...x, ...p } : x)) });
  const ajouterPiece = () => {
    const precedente = m.pieces.at(-1);
    const p: Piece = { id: crypto.randomUUID(), nom: NOMS[Math.min(m.pieces.length, NOMS.length - 1)], longueur: 0, largeur: 0, hauteur: precedente?.hauteur || 2.8, ouvertures: [{ type: 'porte', mur: 2, largeur: 0.9, hauteur: 2.1, position: 0.3 }], travaux: [] };
    maj({ pieces: [...m.pieces, p] }); setOuverte(p.id);
  };
  const ajouterTravail = (piece: Piece, id: string) => {
    const pr = prestations.find((x) => x.id === id);
    if (!pr) return;
    const t: Travail = { designation: pr.designation, unite: pr.unite, base: baseProposee(pr.designation, pr.unite), quantite: pr.unite === 'm²' || pr.unite === 'ml' ? 0 : 1, chute: chuteProposee(pr.designation), prix: pr.prix, cout: pr.cout };
    majPiece(piece.id, { travaux: [...piece.travaux, t] });
  };

  const totalBrut = m.pieces.reduce((s, p) => s + p.travaux.reduce((u, t) => u + Math.round(quantite(p, t) * t.prix), 0), 0);
  const total = m.pieces.reduce((s, p) => s + p.travaux.reduce((u, t) => u + Math.round(quantite(p, t) * prixAjuste(t.prix, m.ajustement_pct)), 0), 0);
  const couts = m.pieces.reduce((s, p) => s + p.travaux.reduce((u, t) => u + (t.cout === null ? 0 : quantite(p, t) * t.cout), 0), 0);
  const avecCout = m.pieces.some((p) => p.travaux.some((t) => t.cout !== null));
  const sol = m.pieces.reduce((s, p) => s + surfaces(p).sol, 0);

  async function telechargerPlan() {
    const svg = plan.current?.querySelector('svg');
    if (!svg) return;
    const [, , w, h] = svg.getAttribute('viewBox')!.split(' ').map(Number);
    const img = new Image();
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(svg))}`;
    await img.decode();
    const c = document.createElement('canvas'); c.width = w * 2; c.height = h * 2;
    const ctx = c.getContext('2d')!; ctx.scale(2, 2); ctx.drawImage(img, 0, 0, w, h);
    const a = document.createElement('a'); a.href = c.toDataURL('image/png'); a.download = `Plan ${m.nom || 'logement'}.png`; a.click();
  }

  return (
    <div className="metre">
      <div className="titre"><div><h1>Métré</h1><p className="note">Mesures intérieures en mètres. Les surfaces et le total se calculent pendant la saisie.</p></div>
        {metre.document_id && <Link className="btn" href={`/gestion/documents/${metre.document_id}`}><Icone nom="devis" />Voir le devis</Link>}
      </div>

      <section className="carte-reglage">
        <div className="grille">
          <label>Nom du métré<input value={m.nom} onChange={(e) => maj({ nom: e.target.value })} /></label>
          <label>Client<select value={m.client_id ?? ''} onChange={(e) => { const c = clients.find((x) => x.id === e.target.value); maj({ client_id: c?.id ?? null, client_nom: c?.nom ?? m.client_nom, adresse: c?.adresse || m.adresse }); }}>
            <option value="">Autre (saisir le nom)</option>{clients.map((c) => <option key={c.id} value={c.id}>{c.nom}</option>)}
          </select></label>
          {!m.client_id && <label>Nom du client<input value={m.client_nom} onChange={(e) => maj({ client_nom: e.target.value })} /></label>}
          <label>Adresse du chantier<input value={m.adresse} onChange={(e) => maj({ adresse: e.target.value })} /></label>
        </div>
      </section>

      <h2>Pièces</h2>
      {m.pieces.map((p, ip) => {
        const s = surfaces(p), open = ouverte === p.id;
        const sousTotal = p.travaux.reduce((u, t) => u + Math.round(quantite(p, t) * prixAjuste(t.prix, m.ajustement_pct)), 0);
        return (
          <section className={`piece${open ? ' ouverte' : ''}`} key={p.id}>
            <button type="button" className="piece-tete" aria-expanded={open} onClick={() => setOuverte(open ? null : p.id)}>
              <span className="piece-num">{ip + 1}</span>
              <span className="piece-nom"><b>{p.nom || 'Pièce'}</b><span>{p.longueur && p.largeur ? `${virgule(p.longueur)} × ${virgule(p.largeur)} m, ${m2(s.sol)} m²` : 'Mesures à saisir'}</span></span>
              <span className="piece-total">{da(sousTotal)}</span>
            </button>
            {open && (
              <div className="piece-corps">
                <div className="puces">{NOMS.map((n) => <button type="button" key={n} className={p.nom === n ? 'actif' : undefined} onClick={() => majPiece(p.id, { nom: n })}>{n}</button>)}</div>
                <div className="grille mesures">
                  <label className="large">Nom de la pièce<input value={p.nom} onChange={(e) => majPiece(p.id, { nom: e.target.value })} /></label>
                  <Nombre label="Longueur" suffixe="m" valeur={p.longueur} onChange={(n) => majPiece(p.id, { longueur: n })} />
                  <Nombre label="Largeur" suffixe="m" valeur={p.largeur} onChange={(n) => majPiece(p.id, { largeur: n })} />
                  <Nombre label="Hauteur" suffixe="m" valeur={p.hauteur} onChange={(n) => majPiece(p.id, { hauteur: n })} />
                </div>
                <dl className="surfaces">
                  <div><dt>Sol</dt><dd>{m2(s.sol)} m²</dd></div><div><dt>Murs</dt><dd>{m2(s.murs)} m²</dd></div>
                  <div><dt>Plafond</dt><dd>{m2(s.plafond)} m²</dd></div><div><dt>Tour</dt><dd>{m2(s.plinthes)} ml</dd></div>
                </dl>

                <h3>Portes et fenêtres</h3>
                {p.ouvertures.map((o, io) => {
                  const majO = (x: Partial<Ouverture>) => majPiece(p.id, { ouvertures: p.ouvertures.map((y, j) => (j === io ? { ...y, ...x } : y)) });
                  return (
                    <div className="ouverture" key={io}>
                      <label>Type<select value={o.type} onChange={(e) => majO({ type: e.target.value as Ouverture['type'] })}><option value="porte">Porte</option><option value="fenetre">Fenêtre</option></select></label>
                      <label>Mur<select value={o.mur} onChange={(e) => majO({ mur: Number(e.target.value) as Mur })}>{MURS.map((n, i) => <option key={n} value={i}>{n}</option>)}</select></label>
                      <Nombre label="Largeur" suffixe="m" valeur={o.largeur} onChange={(n) => majO({ largeur: n })} />
                      <Nombre label="Hauteur" suffixe="m" valeur={o.hauteur} onChange={(n) => majO({ hauteur: n })} />
                      <Nombre label="Depuis le coin" suffixe="m" valeur={o.position} onChange={(n) => majO({ position: n })} />
                      <button type="button" className="danger" aria-label="Retirer" onClick={() => majPiece(p.id, { ouvertures: p.ouvertures.filter((_, j) => j !== io) })}>Retirer</button>
                    </div>
                  );
                })}
                <div className="rang">
                  <button type="button" onClick={() => majPiece(p.id, { ouvertures: [...p.ouvertures, { type: 'porte', mur: 2, largeur: 0.9, hauteur: 2.1, position: 0.3 }] })}><Icone nom="ajout" />Porte</button>
                  <button type="button" onClick={() => majPiece(p.id, { ouvertures: [...p.ouvertures, { type: 'fenetre', mur: 0, largeur: 1.2, hauteur: 1.2, position: Math.max(0, (p.longueur - 1.2) / 2) }] })}><Icone nom="ajout" />Fenêtre</button>
                </div>

                <h3>Travaux et prix</h3>
                {p.travaux.length > 0 && (
                  <ul className="travaux">
                    {p.travaux.map((t, it) => {
                      const majT = (x: Partial<Travail>) => majPiece(p.id, { travaux: p.travaux.map((y, j) => (j === it ? { ...y, ...x } : y)) });
                      const q = quantite(p, t), pa = prixAjuste(t.prix, m.ajustement_pct);
                      return (
                        <li key={it}>
                          <div className="travail-tete"><b>{t.designation}</b><span>{da(Math.round(q * pa))}</span></div>
                          <div className="travail-champs">
                            <label>Calculé sur<select value={t.base} onChange={(e) => majT({ base: e.target.value as Base })}>{Object.entries(BASES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
                            {t.base === 'unite'
                              ? <Nombre label="Quantité" suffixe={t.unite} valeur={t.quantite} onChange={(n) => majT({ quantite: n })} />
                              : <Nombre label="Chute" suffixe="%" valeur={t.chute} onChange={(n) => majT({ chute: n })} />}
                            <Nombre label="Prix unitaire" suffixe="DA" valeur={t.prix} onChange={(n) => majT({ prix: n })} />
                          </div>
                          <p className="note">{virgule(q) || '0'} {t.unite} × {da(pa)}{m.ajustement_pct ? ` (prix ajusté de ${m.ajustement_pct > 0 ? '+' : ''}${virgule(m.ajustement_pct)} %)` : ''}<button type="button" className="lien-danger" onClick={() => majPiece(p.id, { travaux: p.travaux.filter((_, j) => j !== it) })}>Retirer</button></p>
                        </li>
                      );
                    })}
                  </ul>
                )}
                <label>Ajouter un travail<select value="" onChange={(e) => ajouterTravail(p, e.target.value)}>
                  <option value="">Choisir dans vos prix…</option>
                  {prestations.map((x) => <option key={x.id} value={x.id}>{x.designation} ({da(x.prix)}/{x.unite})</option>)}
                </select></label>
                <div className="rang piece-pied">
                  {ip > 0 && m.pieces[ip - 1].travaux.length > 0 && <button type="button" onClick={() => majPiece(p.id, { travaux: [...p.travaux, ...m.pieces[ip - 1].travaux.map((t) => ({ ...t }))] })}>Mêmes travaux que « {m.pieces[ip - 1].nom} »</button>}
                  <button type="button" className="danger" onClick={() => { maj({ pieces: m.pieces.filter((x) => x.id !== p.id) }); setOuverte(null); }}>Supprimer la pièce</button>
                </div>
              </div>
            )}
          </section>
        );
      })}
      <button type="button" className="ajout-piece" onClick={ajouterPiece}><Icone nom="ajout" />Ajouter une pièce</button>

      <section className="carte-reglage bilan">
        <h2><Icone nom="prix" />Ajuster les prix et total</h2>
        <p className="note">Augmentez tous les prix (marge, chantier difficile) ou baissez-les (geste commercial) avant de créer le devis.</p>
        <div className="ajustement">
          <input type="range" min={-30} max={50} step={1} value={m.ajustement_pct} aria-label="Ajustement des prix en pourcentage" onChange={(e) => maj({ ajustement_pct: Number(e.target.value) })} />
          <Nombre label="Ajustement" suffixe="%" valeur={Math.abs(m.ajustement_pct)} onChange={(n) => maj({ ajustement_pct: m.ajustement_pct < 0 ? -n : n })} className="petit" />
          <div className="rang">{[-10, -5, 0, 5, 10, 20].map((v) => <button type="button" key={v} className={m.ajustement_pct === v ? 'actif puce' : 'puce'} onClick={() => maj({ ajustement_pct: v })}>{v > 0 ? `+${v}` : v} %</button>)}</div>
        </div>
        <div className="totaux">
          <p><span>Surface au sol</span><span>{m2(sol)} m²</span></p>
          <p><span>Total aux prix de base</span><span>{da(totalBrut)}</span></p>
          {m.ajustement_pct !== 0 && <p><span>Ajustement {m.ajustement_pct > 0 ? '+' : ''}{virgule(m.ajustement_pct)} %</span><span>{da(total - totalBrut)}</span></p>}
          <p className="grand"><span>Total des travaux</span><span>{da(total)}</span></p>
          {sol > 0 && <p><span>Soit au m² de sol</span><span>{da(Math.round(total / sol))}</span></p>}
          {avecCout && <p className="marge"><span>Marge prévue, visible par vous seul</span><span>{da(Math.round(total - couts))}</span></p>}
        </div>
      </section>

      <section className="carte-reglage">
        <h2><Icone nom="realisations" />Plan</h2>
        <div className="plan-cadre" ref={plan}>
          {m.pieces.some((p) => p.longueur > 0 && p.largeur > 0)
            ? <Plan pieces={m.pieces} titre={m.nom} client={m.client_nom} adresse={m.adresse} entreprise={entreprise} date={date} />
            : <p className="vide">Saisissez la longueur et la largeur d&apos;une pièce pour voir le plan.</p>}
        </div>
        <div className="rang">
          <button type="button" onClick={() => void telechargerPlan()}><Icone nom="pdf" />Télécharger l&apos;image</button>
          <button type="button" onClick={() => window.print()}><Icone nom="pdf" />Imprimer ou PDF</button>
        </div>
      </section>

      <div className="barre-action">
        <button className="or" disabled={attente} onClick={() => demarrer(async () => { const r = await devisDepuisMetre(metre.id, m); if (r) setEtat(r); else setModifie(false); })}><Icone nom="devis" />Créer le devis</button>
        <button disabled={attente} onClick={() => demarrer(async () => { const r = await enregistrerMetre(metre.id, m); setEtat(r); if (r?.ok) setModifie(false); })}>{attente ? 'Un instant…' : 'Enregistrer'}</button>
        <Confirmer question="Supprimer ce métré ? Le devis déjà créé reste." action={supprimerMetre.bind(null, metre.id)} />
        <p role="status" className={etat?.erreur ? 'erreur' : 'ok'}>{!attente && (etat?.erreur ?? etat?.ok ?? (modifie ? 'Modifications non enregistrées' : ''))}</p>
      </div>
    </div>
  );
}
