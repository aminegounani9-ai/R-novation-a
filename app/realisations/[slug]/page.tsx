import type { Metadata } from 'next';
import Link from 'next/link';
import { Icone } from '@/components/icones';
import { notFound } from 'next/navigation';
import { AvantApres } from '@/components/avant-apres';
import { urlPhoto } from '@/lib/photo';
import { entreprisePublique, realisationsPubliees } from '@/lib/public';
import '../../site.css';

// Rendu à chaque visite : l'hébergement gratuit sur Cloudflare n'a pas de cache de pages.
export const dynamic = 'force-dynamic';
type P = { params: Promise<{ slug: string }> };
const trouver = async (p: P['params']) => { const { slug } = await p; return (await realisationsPubliees()).find((r) => r.slug === slug); };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const r = await trouver(params), p = r?.photos.find((x) => x.moment === 'apres');
  return { title: r?.titre ?? 'Réalisation', description: r?.description.slice(0, 160), openGraph: p ? { images: [urlPhoto(p.chemin)] } : undefined };
}

export default async function PageRealisation({ params }: P) {
  const r = await trouver(params);
  if (!r) notFound();
  const e = await entreprisePublique();
  const avant = r.photos.find((p) => p.moment === 'avant'), apres = r.photos.find((p) => p.moment === 'apres');
  const paire = avant && apres, autres = r.photos.filter((p) => !paire || (p !== avant && p !== apres));
  return (
    <div className="site">
      <header className="haut court"><div className="barre enveloppe"><Link href="/" className="marque"><span className="logo"><Icone nom="accueil" /></span>{e.nom}</Link><Link className="btn or" href="/#devis">Demander un devis</Link></div><div className="enveloppe"><h1 className="xl" dir="auto">{r.titre}</h1><p>{[r.ville, r.surface, r.duree].filter(Boolean).join(', ')}</p></div></header>
      <main className="bloc enveloppe chantier">
        {paire && <AvantApres avant={<img src={urlPhoto(avant.chemin)} alt="" />} apres={<img src={urlPhoto(apres.chemin)} alt={`${r.titre}, après travaux`} />} textes={{ avant: 'Avant', apres: 'Après', comparer: 'Comparer avant et après travaux' }} />}
        {r.description && <p className="description" dir="auto">{r.description}</p>}
        {r.travaux.length > 0 && <p><b>Travaux :</b> {r.travaux.join(', ')}</p>}
        <div className="photos">{autres.map((p) => <figure key={p.id}><img src={urlPhoto(p.chemin)} alt="" loading="lazy" /><figcaption>{{ avant: 'Avant', pendant: 'Pendant les travaux', apres: 'Après' }[p.moment]}</figcaption></figure>)}</div>
        <p><Link href="/realisations">Toutes les réalisations</Link></p>
      </main>
    </div>
  );
}
