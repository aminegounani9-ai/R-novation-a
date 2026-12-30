import type { Metadata } from 'next';
import { Accueil } from '@/components/accueil';
import { entreprisePublique } from '@/lib/public';

// Rendu à chaque visite : l'hébergement gratuit sur Cloudflare n'a pas de cache de pages.
export const dynamic = 'force-dynamic';
export async function generateMetadata(): Promise<Metadata> {
  return {
    title: `${(await entreprisePublique()).nom} : ترميم وتجديد الشقق`,
    description: 'دهان، أسقف وجدران BA13، كهرباء. اطلب تقدير السعر عبر واتساب.',
    alternates: { canonical: '/ar', languages: { fr: '/', ar: '/ar' } },
  };
}
export default function Page() { return <Accueil langue="ar" />; }
