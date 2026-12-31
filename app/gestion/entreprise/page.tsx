import type { Metadata } from 'next';
import { enregistrerEntreprise } from '../actions';
import { Formulaire } from '@/components/formulaire';
import { membre } from '@/lib/supabase';

export const metadata: Metadata = { title: 'Entreprise' };

export default async function PageEntreprise() {
  const { entreprise: e } = await membre();
  const c = (n: keyof typeof e, l: string, type = 'text') => <label>{l}<input name={n} type={type} defaultValue={e[n]} /></label>;
  return (
    <>
      <div className="titre"><h1>Votre entreprise</h1></div>
      <Formulaire action={enregistrerEntreprise}>
        <h2>Visible sur le site et les documents</h2>
        <div className="grille">{c('nom', 'Nom commercial')}{c('activite', 'Activité')}{c('ville', 'Ville')}{c('telephone', 'Téléphone', 'tel')}{c('whatsapp', 'Numéro WhatsApp', 'tel')}{c('email', 'E-mail', 'email')}</div>
        <h2>Visible seulement sur les documents</h2>
        <p className="note">Laissez vide ce que vous n'avez pas encore.</p>
        <div className="grille">{c('adresse', 'Adresse')}{c('rc', 'Registre du commerce (RC)')}{c('nif', 'NIF')}{c('nis', 'NIS')}{c('ai', "Article d'imposition")}{c('rib', 'Compte bancaire ou CCP')}</div>
        <h2>Réglages des nouveaux devis</h2>
        <div className="grille"><label>Validité (jours)<input name="validite_jours" type="number" min={1} max={365} defaultValue={e.validite_jours} /></label><label>Acompte (%)<input name="acompte_pct" inputMode="decimal" defaultValue={String(e.acompte_pct).replace('.', ',')} /></label><label>TVA<select name="tva_pct" defaultValue={e.tva_pct}><option value={0}>Sans TVA</option><option value={9}>9 %</option><option value={19}>19 %</option></select></label></div>
        <label>Conditions ajoutées à chaque nouveau devis<textarea name="conditions" rows={3} defaultValue={e.conditions} /></label>
        <p className="note">Le taux de TVA dépend de votre régime fiscal. Demandez-le à votre service des impôts.</p>
      </Formulaire>
    </>
  );
}
