'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const LIENS = [['', 'Accueil'], ['demandes', 'Demandes'], ['documents', 'Devis'], ['clients', 'Clients'], ['prestations', 'Prix'], ['realisations', 'Réalisations'], ['entreprise', 'Entreprise']];

export function Navigation({ nouvelles }: { nouvelles: number }) {
  const ici = usePathname().split('/')[2] ?? '';
  return (
    <nav aria-label="Rubriques">
      {LIENS.map(([k, l]) => <Link key={k} href={`/gestion${k && `/${k}`}`} aria-current={ici === k ? 'page' : undefined}>{l}{k === 'demandes' && nouvelles > 0 && <b aria-label={`${nouvelles} nouvelles`}>{nouvelles}</b>}</Link>)}
    </nav>
  );
}
