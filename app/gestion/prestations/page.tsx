import type { Metadata } from 'next';
import { enregistrerPrestation, supprimerPrestation } from '../actions';
import { Confirmer } from '@/components/confirmer';
import { Formulaire } from '@/components/formulaire';
import { da } from '@/lib/format';
import { lire, membre } from '@/lib/supabase';
import { UNITES, type Prestation } from '@/lib/types';

export const metadata: Metadata = { title: 'Prix' };
const t = (n?: number | null) => (n === null || n === undefined ? '' : String(n).replace('.', ','));

const Champs = ({ p }: { p?: Prestation }) => (
  <div className="grille">
    {p && <input type="hidden" name="id" value={p.id} />}
    <label className="large">Prestation<input name="designation" defaultValue={p?.designation} required /></label>
    <label>Unité<select name="unite" defaultValue={p?.unite}>{UNITES.map((u) => <option key={u}>{u}</option>)}</select></label>
    <label>Prix client (DA)<input name="prix" inputMode="decimal" defaultValue={t(p?.prix)} required /></label>
    <label>Votre coût (DA)<input name="cout" inputMode="decimal" defaultValue={t(p?.cout)} /></label>
  </div>
);

export default async function Prestations() {
  const { db } = await membre();
  const liste = lire<Prestation[]>(await db.from('prestations').select('*').order('cree_le').order('designation'));
  return (
    <>
      <div className="titre"><h1>Vos prix</h1></div>
      <p className="note">Les prix de départ sont des moyennes relevées sur Bricoram, à remplacer par les vôtres. Touchez un prix pour le modifier. Un devis déjà créé ne change pas.</p>
      {liste.map((p) => <details className="fiche" key={p.id}><summary><b>{p.designation}</b><span>{da(p.prix)}/{p.unite}</span></summary><Formulaire action={enregistrerPrestation}><Champs p={p} /></Formulaire><Confirmer question={`Supprimer « ${p.designation} » de vos prix ?`} action={supprimerPrestation.bind(null, p.id)} /></details>)}
      <h2>Nouvelle prestation</h2><Formulaire action={enregistrerPrestation} bouton="Ajouter" vider><Champs /></Formulaire>
    </>
  );
}
