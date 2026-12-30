import { enregistrerRealisation } from '@/app/gestion/actions';
import { TRAVAUX, type Realisation } from '@/lib/types';
import { Formulaire } from './formulaire';

export function FicheRealisation({ r }: { r?: Realisation }) {
  return (
    <Formulaire action={enregistrerRealisation} bouton={r ? 'Enregistrer' : 'Créer, puis ajouter les photos'}>
      {r && <input type="hidden" name="id" value={r.id} />}
      <div className="grille"><label className="large">Titre<input name="titre" required maxLength={140} defaultValue={r?.titre} placeholder="Salon avec faux plafond et spots" /></label><label>Ville<input name="ville" defaultValue={r?.ville} /></label><label>Surface<input name="surface" defaultValue={r?.surface} placeholder="25 m²" /></label><label>Durée<input name="duree" defaultValue={r?.duree} placeholder="6 jours" /></label></div>
      <fieldset><legend>Travaux réalisés</legend><div className="rang">{TRAVAUX.map((t) => <label className="coche" key={t}><input type="checkbox" name="travaux" value={t} defaultChecked={r?.travaux.includes(t)} />{t}</label>)}</div></fieldset>
      <label>Description<textarea name="description" rows={4} defaultValue={r?.description} /></label>
      {r && <label className="coche"><input type="checkbox" name="publie" defaultChecked={r.publie} />Visible sur le site (demandez d'abord l'accord du client)</label>}
    </Formulaire>
  );
}
