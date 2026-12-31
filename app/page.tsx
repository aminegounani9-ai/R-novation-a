import type { Metadata } from 'next';
import { Accueil } from '@/components/accueil';
import { entreprisePublique } from '@/lib/public';

// Rendu à chaque visite : l'hébergement gratuit sur Cloudflare n'a pas de cache de pages.
export const dynamic = 'force-dynamic';
export async function generateMetadata(): Promise<Metadata> {
  const e = await entreprisePublique();
  return {
    title: `${e.nom} : rénovation d'appartements${e.ville ? ` à ${e.ville}` : ''}`,
    description: 'Peinture, faux plafond et cloison BA13, électricité. Demandez votre devis par WhatsApp.',
    alternates: { canonical: '/', languages: { fr: '/', ar: '/ar' } },
  };
}
export default function Page() { return <Accueil langue="fr" />; }
