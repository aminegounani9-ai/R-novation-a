import type { Metadata } from 'next';
import Link from 'next/link';
import { Galerie } from '@/components/realisations';
import { entreprisePublique, realisationsPubliees } from '@/lib/public';
import '../site.css';

export const revalidate = 300;
export const metadata: Metadata = { title: 'Nos réalisations', description: 'Chantiers de rénovation réalisés : photos avant et après.' };

export default async function Realisations() {
  const [e, liste] = await Promise.all([entreprisePublique(), realisationsPubliees()]);
  return (
    <div className="site">
      <header className="b haut court"><div className="barre"><Link href="/"><b>{e.nom}</b></Link><Link className="btn or" href="/#devis">Demander un devis</Link></div><h1>Nos réalisations</h1></header>
      <main className="b">{liste.length ? <Galerie liste={liste} /> : <p>Les premières photos de chantiers arrivent bientôt.</p>}</main>
    </div>
  );
}
