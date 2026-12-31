import type { Metadata } from 'next';
import { EditeurSite } from '@/components/editeur-site';
import { contenuSite } from '@/lib/public';
import { membre } from '@/lib/supabase';
import { TEXTES } from '@/lib/textes';

export const metadata: Metadata = { title: 'Mon site' };

export default async function MonSite() {
  await membre();
  const contenu = await contenuSite();
  return (
    <>
      <div className="titre"><div><h1>Mon site</h1><p className="note">Ce que vos clients voient. Un champ laissé vide garde le texte proposé.</p></div><a className="btn" href="/" target="_blank">Voir le site</a></div>
      <EditeurSite depart={contenu} services={TEXTES.fr.services.map(([n]) => n)} defauts={{ titre_fr: TEXTES.fr.titre, sous_titre_fr: TEXTES.fr.sousTitre, titre_ar: TEXTES.ar.titre, sous_titre_ar: TEXTES.ar.sousTitre }} />
    </>
  );
}
