/** Métiers de la rénovation : sert à ranger les prix et la liste des travaux. Le métier se déduit du nom de la prestation. */
export const METIERS = [
  { id: 'peinture', nom: 'Peinture et enduit', icone: 'peinture', motifs: /peint|enduit|satin|mat\b|vernis|papier peint|badigeon/ },
  { id: 'platre', nom: 'Plâtre, BA13 et faux plafond', icone: 'plafond', motifs: /ba13|placo|pl[aâ]tre|faux plafond|cloison|corniche|staff/ },
  { id: 'electricite', nom: 'Électricité', icone: 'electricite', motifs: /[ée]lectri|prise|interrupteur|spot|c[aâ]bl|tableau|lustre|luminaire|led/ },
  { id: 'plomberie', nom: 'Plomberie et sanitaire', icone: 'plomberie', motifs: /plomb|robinet|wc|lavabo|douche|baignoire|chauffe|radiateur|[ée]vier|fuite|sanitaire/ },
  { id: 'carrelage', nom: 'Carrelage et sols', icone: 'carrelage', motifs: /carrel|fa[iï]ence|parquet|gerflex|sol|marbre|plinthe|granito/ },
  { id: 'menuiserie', nom: 'Menuiserie', icone: 'menuiserie', motifs: /menuis|porte|fen[eê]tre|placard|aluminium|alu\b|pvc|bois|cuisine/ },
  { id: 'climatisation', nom: 'Climatisation', icone: 'climatisation', motifs: /clim|split|btu/ },
  { id: 'autre', nom: 'Autres travaux', icone: 'prix', motifs: /$^/ },
] as const;

export type Metier = (typeof METIERS)[number];

export function metierDe(designation: string): Metier {
  const d = designation.toLowerCase();
  return METIERS.find((m) => m.motifs.test(d)) ?? METIERS[METIERS.length - 1];
}

/** Range une liste par métier, dans l'ordre de METIERS, sans groupe vide. */
export function parMetier<T extends { designation: string }>(liste: T[]) {
  return METIERS.map((m) => ({ metier: m, items: liste.filter((x) => metierDe(x.designation).id === m.id) })).filter((g) => g.items.length);
}
