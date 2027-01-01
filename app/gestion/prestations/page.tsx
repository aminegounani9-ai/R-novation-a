import type { Metadata } from 'next';
import { enregistrerPrestation, supprimerPrestation } from '../actions';
import { Confirmer } from '@/components/confirmer';
import { Formulaire } from '@/components/formulaire';
import { Icone, type NomIcone } from '@/components/icones';
import { PrixRapide } from '@/components/prix-rapide';
import { parMetier } from '@/lib/metiers';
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
      <div className="titre"><div><h1>Vos prix</h1><p className="note">Changez un prix directement dans la case : il est enregistré tout seul. Ces prix servent au métré et aux devis. Un devis déjà créé ne change pas.</p></div><a className="btn" href="#nouvelle">+ Nouvelle prestation</a></div>
      {parMetier(liste).map(({ metier, items }) => (
        <section className="metier" key={metier.id}>
          <h2><span className="metier-icone"><Icone nom={metier.icone as NomIcone} /></span>{metier.nom}<span className="compte-metier">{items.length}</span></h2>
          <ul className="prix-liste">
            {items.map((p) => (
              <li key={p.id}>
                <span className="prix-nom" dir="auto">{p.designation}</span>
                <PrixRapide id={p.id} prix={Number(p.prix)} unite={p.unite} nom={p.designation} />
                <details className="prix-plus"><summary>Modifier</summary><Formulaire action={enregistrerPrestation}><Champs p={p} /></Formulaire><Confirmer question={`Supprimer « ${p.designation} » de vos prix ?`} action={supprimerPrestation.bind(null, p.id)} /></details>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <section className="carte-reglage" id="nouvelle"><h2>Nouvelle prestation</h2><p className="note">Le métier est reconnu d&apos;après le nom (peinture, enduit, BA13, prise, WC, carrelage, climatiseur…).</p><Formulaire action={enregistrerPrestation} bouton="Ajouter" vider><Champs /></Formulaire></section>
    </>
  );
}
