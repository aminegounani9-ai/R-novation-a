/** Icônes au trait, dessinées pour l'application (24 × 24). */
const D = {
  accueil: 'M3 11.5 12 4l9 7.5M5.5 9.5V20h13V9.5M10 20v-5.5h4V20',
  devis: 'M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6',
  demandes: 'M4 5h16v11H8l-4 4zM8 9h8M8 12h5',
  clients: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM2.5 20c.6-3.5 3.2-5.5 6.5-5.5s5.9 2 6.5 5.5M16 4.3a3.5 3.5 0 0 1 0 6.4M18 14.8c1.9.8 3.1 2.6 3.5 5.2',
  plus: 'M5 12h.01M12 12h.01M19 12h.01',
  prix: 'M3 12V4h8l10 10-8 8zM7.5 8.5h.01',
  realisations: 'M4 5h16v14H4zM4 15l4.5-4.5 4 4L15 12l5 5M15.5 9h.01',
  entreprise: 'M4 21V7l8-4 8 4v14M9 21v-5h6v5M8 10h.01M12 10h.01M16 10h.01',
  site: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM3 12h18M12 3c2.5 2.6 3.7 5.6 3.7 9s-1.2 6.4-3.7 9c-2.5-2.6-3.7-5.6-3.7-9S9.5 5.6 12 3Z',
  cle: 'M14.5 10a4.5 4.5 0 1 0-4 4.47V17h2.5v2.5h2.5V22H20v-3.5L14.47 13A4.5 4.5 0 0 0 14.5 10ZM8 8h.01',
  sortie: 'M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10',
  ajout: 'M12 5v14M5 12h14',
  whatsapp: 'M4 20l1.3-4A8 8 0 1 1 8.2 19zM9 8.5c0 3.5 3 6.5 6.5 6.5l1-1.5-2-1-1 1c-1-.5-2-1.5-2.5-2.5l1-1-1-2z',
  pdf: 'M7 3h7l5 5v13H7zM14 3v5h5M12 11v6M9.5 14.5 12 17l2.5-2.5',
  lien: 'M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1',
  peinture: 'M4 4h13v5H4zM17 6.5h2.5V12H11v3M9.5 15h3v6h-3z',
  plafond: 'M3 5h18M5 5v3h14V5M8 12h.01M12 12h.01M16 12h.01M8 12l-1.5 3M12 12v3.5M16 12l1.5 3',
  cloison: 'M4 4h16v16H4zM12 4v16M4 12h8M15 9h2M15 13h2',
  electricite: 'M13 3 5 14h6l-1 7 8-11h-6z',
  plomberie: 'M4 8h6v4h4a3 3 0 0 1 3 3v1M7 8V5M4 5h6M17 19.5a1.5 1.5 0 1 0 3 0c0-1-1.5-3-1.5-3s-1.5 2-1.5 3Z',
  carrelage: 'M4 4h16v16H4zM4 9.33h16M4 14.67h16M9.33 4v16M14.67 4v16',
  menuiserie: 'M6 21V3h12v18M3 21h18M14 12h.01',
  climatisation: 'M3 5h18v7H3zM6 9h12M8 15c0 1.5-1 2-1 3.5M12 15v4M16 15c0 1.5 1 2 1 3.5',
  metre: 'M3 17 17 3l4 4L7 21zM7 13l2 2M10 10l2 2M13 7l2 2',
  telephone: 'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2',
  fleche: 'M9 6l6 6-6 6',
} as const;
export type NomIcone = keyof typeof D;

export function Icone({ nom, className }: { nom: NomIcone; className?: string }) {
  return <svg className={className} viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={D[nom]} pathLength={1} /></svg>;
}
