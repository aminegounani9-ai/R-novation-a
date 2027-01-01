/** Contenu de la page publique, réglé depuis « Mon site ». Tout champ vide reprend le texte par défaut. */
export type Chiffre = { valeur: string; fr: string; ar: string };
export type Avis = { nom: string; ville: string; texte: string; note: number };
export type Question = { q: string; r: string };
export const COULEURS = { bleu: ['Bleu chantier', '#2340e8'], vert: ['Vert', '#13795b'], terre: ['Terre cuite', '#b4462b'], nuit: ['Nuit', '#1f2a5c'] } as const;
export type Couleur = keyof typeof COULEURS;
export type SiteContenu = {
  titre_fr: string; sous_titre_fr: string; titre_ar: string; sous_titre_ar: string;
  video: string; // lien YouTube ou chemin d'une vidéo envoyée
  image: string; // photo d'accueil envoyée
  chiffres: Chiffre[];
  avis: Avis[];
  services: boolean[];
  sections: { realisations: boolean; etapes: boolean; avis: boolean; questions: boolean };
  questions: Question[]; // vides : questions proposées par défaut
  zones: string; horaires: string;
  couleur: Couleur;
};

export const CONTENU_DEFAUT: SiteContenu = {
  titre_fr: '', sous_titre_fr: '', titre_ar: '', sous_titre_ar: '', video: '', image: '',
  chiffres: [{ valeur: '', fr: '', ar: '' }, { valeur: '', fr: '', ar: '' }, { valeur: '', fr: '', ar: '' }],
  avis: [],
  services: Array(8).fill(true),
  sections: { realisations: true, etapes: true, avis: true, questions: true },
  questions: [], zones: '', horaires: '', couleur: 'bleu',
};

const txt = (v: unknown, max = 400) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

/** Nettoie un contenu lu ou reçu : formes inattendues ignorées, longueurs bornées. */
export function normaliser(brut: unknown): SiteContenu {
  const o = (brut && typeof brut === 'object' ? brut : {}) as Record<string, unknown>;
  const liste = (v: unknown) => (Array.isArray(v) ? v : []) as Record<string, unknown>[];
  const s = (o.sections ?? {}) as Record<string, unknown>;
  const services = Array.isArray(o.services) ? o.services : [];
  return {
    titre_fr: txt(o.titre_fr, 120), sous_titre_fr: txt(o.sous_titre_fr, 300), titre_ar: txt(o.titre_ar, 120), sous_titre_ar: txt(o.sous_titre_ar, 300),
    video: txt(o.video, 300), image: txt(o.image, 300),
    chiffres: [0, 1, 2].map((i) => { const c = liste(o.chiffres)[i] ?? {}; return { valeur: txt(c.valeur, 12), fr: txt(c.fr, 40), ar: txt(c.ar, 40) }; }),
    avis: liste(o.avis).slice(0, 8).map((a) => ({ nom: txt(a.nom, 60), ville: txt(a.ville, 60), texte: txt(a.texte, 400), note: Math.min(5, Math.max(1, Math.round(Number(a.note) || 5))) })).filter((a) => a.nom && a.texte),
    services: Array.from({ length: 8 }, (_, i) => services[i] !== false),
    sections: { realisations: s.realisations !== false, etapes: s.etapes !== false, avis: s.avis !== false, questions: s.questions !== false },
    questions: liste(o.questions).slice(0, 10).map((x) => ({ q: txt(x.q, 160), r: txt(x.r, 600) })).filter((x) => x.q && x.r),
    zones: txt(o.zones, 200), horaires: txt(o.horaires, 120),
    couleur: typeof o.couleur === 'string' && o.couleur in COULEURS ? (o.couleur as Couleur) : 'bleu',
  };
}

/** Identifiant YouTube d'un lien (watch, youtu.be, shorts), sinon null. */
export function idYoutube(lien: string): string | null {
  const m = lien.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/);
  return m ? m[1] : null;
}

export const urlMedia = (chemin: string) => `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/medias/${chemin}`;
