import type { LignePublique } from './types';

export const arrondi = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

/** Lit « 1 250,50 » comme 1250.5 ; renvoie null si le texte n'est pas un nombre positif. */
export function lireNombre(texte: string): number | null {
  const t = texte.replace(/[\s\u00a0\u202f]/g, '').replace(',', '.');
  return /^\d+(\.\d+)?$|^\.\d+$/.test(t) ? Number(t) : null;
}

type Reglages = { remise: number; tva_pct: number; acompte_pct: number };

export function totaux(d: Reglages, lignes: LignePublique[]) {
  const brut = arrondi(lignes.reduce((s, l) => s + arrondi(l.quantite * l.prix), 0));
  const remise = Math.min(brut, d.remise);
  const ht = arrondi(brut - remise);
  const tva = arrondi((ht * d.tva_pct) / 100);
  const ttc = arrondi(ht + tva);
  return { brut, remise, ht, tva, ttc, acompte: arrondi((ttc * d.acompte_pct) / 100) };
}

/** Marge hors taxe, ou null tant qu'un coût manque sur une ligne chiffrée. */
export function marge(ht: number, lignes: (LignePublique & { cout: number | null })[]) {
  if (!lignes.length || lignes.some((l) => l.prix > 0 && l.cout === null)) return null;
  return arrondi(ht - lignes.reduce((s, l) => s + arrondi(l.quantite * (l.cout ?? 0)), 0));
}
