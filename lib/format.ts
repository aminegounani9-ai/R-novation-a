const ESPACE = '\u00a0';

export function da(n: number): string {
  const [e, c] = Math.abs(n).toFixed(2).split('.');
  return (n < 0 ? '-' : '') + e.replace(/\B(?=(\d{3})+$)/g, ESPACE) + (c === '00' ? '' : `,${c}`) + `${ESPACE}DA`;
}
export const quantite = (n: number) => String(n).replace('.', ',');
export const dateFr = (iso: string) => iso.slice(0, 10).split('-').reverse().join('/');
export const aujourdhui = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Algiers' }).format(new Date());
export function ajouterJours(iso: string, n: number) {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
/** Numéro algérien ou international au format attendu par wa.me. */
export function numeroWhatsApp(t: string) {
  const n = t.replace(/\D/g, '').replace(/^00/, '');
  return n.startsWith('0') ? `213${n.slice(1)}` : n;
}
export const lienWhatsApp = (tel: string, texte: string) => `https://wa.me/${numeroWhatsApp(tel)}?text=${encodeURIComponent(texte)}`;
export const slug = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
/** Un devis envoyé depuis au moins trois jours sans réponse est à relancer. */
export const aRelancer = (d: { statut: string; envoye_le: string | null }) =>
  d.statut === 'envoye' && !!d.envoye_le && d.envoye_le <= ajouterJours(aujourdhui(), -3);
