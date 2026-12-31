import type { Metadata } from 'next';
import Link from 'next/link';
import { deconnecter } from '@/app/actions';
import { Navigation } from '@/components/navigation';
import { membre } from '@/lib/supabase';
import './gestion.css';

export const metadata: Metadata = { title: { default: 'Gestion', template: '%s, gestion' }, robots: { index: false } };

export default async function Gestion({ children }: { children: React.ReactNode }) {
  const { db, entreprise } = await membre();
  const { count } = await db.from('demandes').select('id', { count: 'exact', head: true }).eq('statut', 'nouvelle');
  return (
    <div className="gestion">
      <header><strong>{entreprise.nom}</strong><Navigation nouvelles={count ?? 0} />
        <div className="compte"><Link href="/">Voir le site</Link><Link href="/gestion/compte">Mot de passe</Link><form action={deconnecter}><button>Se déconnecter</button></form></div>
      </header>
      <main>{children}</main>
    </div>
  );
}
