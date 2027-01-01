/** Métré : calcul des surfaces d'une pièce et des quantités de travaux. Toutes les mesures sont en mètres. */
export type Mur = 0 | 1 | 2 | 3; // haut, droite, bas, gauche (vue de dessus)
export type Ouverture = { type: 'porte' | 'fenetre'; mur: Mur; largeur: number; hauteur: number; position: number };
export type Base = 'sol' | 'plafond' | 'murs' | 'murs_plafond' | 'plinthes' | 'unite';
export type Travail = { designation: string; unite: string; base: Base; quantite: number; chute: number; prix: number; cout: number | null };
export type Piece = { id: string; nom: string; longueur: number; largeur: number; hauteur: number; ouvertures: Ouverture[]; travaux: Travail[] };

export const BASES: Record<Base, string> = { sol: 'Sol', plafond: 'Plafond', murs: 'Murs', murs_plafond: 'Murs + plafond', plinthes: 'Tour de pièce (ml)', unite: 'Quantité saisie' };

const r2 = (n: number) => Math.round(n * 100) / 100;
const pos = (n: unknown) => (Number.isFinite(Number(n)) && Number(n) > 0 ? Number(n) : 0);

export function surfaces(p: Pick<Piece, 'longueur' | 'largeur' | 'hauteur' | 'ouvertures'>) {
  const L = pos(p.longueur), l = pos(p.largeur), h = pos(p.hauteur);
  const sol = L * l, perimetre = 2 * (L + l);
  const ouvertures = p.ouvertures.reduce((s, o) => s + pos(o.largeur) * pos(o.hauteur), 0);
  const portes = p.ouvertures.filter((o) => o.type === 'porte').reduce((s, o) => s + pos(o.largeur), 0);
  return { sol: r2(sol), plafond: r2(sol), perimetre: r2(perimetre), murs: r2(Math.max(0, perimetre * h - ouvertures)), plinthes: r2(Math.max(0, perimetre - portes)), ouvertures: r2(ouvertures) };
}

/** Quantité d'un travail : la surface de sa base, plus la part de chute (carrelage, plaques). */
export function quantite(p: Piece, t: Travail) {
  const s = surfaces(p);
  const brut = t.base === 'unite' ? pos(t.quantite) : t.base === 'murs_plafond' ? s.murs + s.plafond : s[t.base];
  return r2(brut * (1 + pos(t.chute) / 100));
}

/** Prix après l'ajustement général (marge ou remise, en %), arrondi au dinar. */
export const prixAjuste = (prix: number, ajustement: number) => Math.round(pos(prix) * (1 + (Number(ajustement) || 0) / 100));

export function lignesDevis(pieces: Piece[], ajustement: number) {
  return pieces.flatMap((p) => p.travaux.map((t) => ({ designation: `${t.designation} (${p.nom || 'pièce'})`, unite: t.unite, quantite: quantite(p, t), prix: prixAjuste(t.prix, ajustement), cout: t.cout })))
    .filter((l) => l.quantite > 0);
}

export const totalMetre = (pieces: Piece[], ajustement: number) => lignesDevis(pieces, ajustement).reduce((s, l) => s + Math.round(l.quantite * l.prix), 0);

/** Base proposée pour une prestation, d'après son unité et son nom. */
export function baseProposee(designation: string, unite: string): Base {
  const d = designation.toLowerCase();
  if (unite === 'ml') return 'plinthes';
  if (unite !== 'm²') return 'unite';
  if (/plafond/.test(d)) return 'plafond';
  if (/carrel|sol|parquet|gerflex/.test(d)) return 'sol';
  if (/fa[iï]ence/.test(d)) return 'murs';
  if (/peint|enduit/.test(d)) return 'murs_plafond';
  return 'murs';
}

export const chuteProposee = (designation: string) => (/carrel|fa[iï]ence|parquet/i.test(designation) ? 10 : 0);
