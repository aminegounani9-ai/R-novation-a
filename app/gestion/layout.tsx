import type { Metadata } from 'next';
import Link from 'next/link';
import { nouveauDocument } from './actions';
import { Icone } from '@/components/icones';
import { Navigation } from '@/components/navigation';
import { membre } from '@/lib/supabase';
import './gestion.css';

export const metadata: Metadata = { title: { default: 'Gestion', template: '%s, gestion' }, robots: { index: false } };

export default async function Gestion({ children }: { children: React.ReactNode }) {
  const { db, entreprise, admin } = await membre();
  const { count } = await db.from('demandes').select('id', { count: 'exact', head: true }).eq('statut', 'nouvelle');
  return (
    <div className="gestion">
      <header className="tete">
        <Link href="/gestion" className="marque-app"><span className="logo"><Icone nom="accueil" /></span><b>{entreprise.nom}</b></Link>
        <form action={nouveauDocument}><button className="bleu rond" name="type" value="devis" aria-label="Commencer un devis"><Icone nom="ajout" /></button></form>
      </header>
      <Navigation nouvelles={count ?? 0} admin={admin} nom={entreprise.nom} />
      <main>{children}</main>
    </div>
  );
}
