'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { deconnecter } from '@/app/actions';
import { Icone, type NomIcone } from './icones';

type Lien = [string, string, NomIcone];
const PRINCIPAUX: Lien[] = [['', 'Accueil', 'accueil'], ['documents', 'Devis', 'devis'], ['demandes', 'Demandes', 'demandes'], ['clients', 'Clients', 'clients']];
const AUTRES: Lien[] = [['metres', 'Métrés et plans', 'metre'], ['site', 'Mon site', 'site'], ['prestations', 'Prix', 'prix'], ['realisations', 'Réalisations', 'realisations'], ['entreprise', 'Entreprise', 'entreprise']];

export function Navigation({ nouvelles, admin, nom }: { nouvelles: number; admin: boolean; nom: string }) {
  const ici = usePathname().split('/')[2] ?? '';
  const feuille = useRef<HTMLDialogElement>(null);
  useEffect(() => { feuille.current?.close(); }, [ici]);
  const autres: Lien[] = [...AUTRES, ...(admin ? [['utilisateurs', 'Utilisateurs', 'clients'] as Lien] : [])];
  const lien = ([k, l, i]: Lien) => (
    <Link key={k} href={`/gestion${k && `/${k}`}`} aria-current={ici === k ? "page" : undefined}>
      <span className="ic"><Icone nom={i} />{k === 'demandes' && nouvelles > 0 && <b aria-label={`${nouvelles} nouvelles`}>{nouvelles}</b>}</span>{l}
    </Link>
  );
  const compte = (
    <div className="compte">
      <Link href="/gestion/compte" aria-current={ici === 'compte' ? 'page' : undefined}><span className="ic"><Icone nom="cle" /></span>Mot de passe</Link>
      <a href="/" target="_blank"><span className="ic"><Icone nom="site" /></span>Voir le site</a>
      <form action={deconnecter}><button><span className="ic"><Icone nom="sortie" /></span>Se déconnecter</button></form>
    </div>
  );
  return (
    <>
      <aside className="cote">
        <Link href="/gestion" className="marque-app"><span className="logo"><Icone nom="accueil" /></span><b>{nom}</b></Link>
        <nav aria-label="Rubriques">{[...PRINCIPAUX, ...autres].map(lien)}</nav>
        {compte}
      </aside>
      <nav className="onglets" aria-label="Rubriques principales">
        {PRINCIPAUX.map(lien)}
        <button type="button" aria-haspopup="dialog" className={autres.some(([k]) => k === ici) || ici === 'compte' ? 'actif' : undefined} onClick={() => feuille.current?.showModal()}><span className="ic"><Icone nom="plus" /></span>Plus</button>
      </nav>
      <dialog ref={feuille} className="feuille" aria-label="Autres rubriques" onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
        <span className="poignee" aria-hidden="true" />
        <nav>{autres.map(lien)}</nav>
        {compte}
      </dialog>
    </>
  );
}
