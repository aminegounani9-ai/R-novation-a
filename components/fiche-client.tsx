import { enregistrerClient } from '@/app/gestion/actions';
import type { Client } from '@/lib/types';
import { Formulaire } from './formulaire';

const SOURCES = ['', 'Bouche-à-oreille', 'Ouedkniss', 'Bricoram', 'Facebook', 'TikTok', 'Site web', 'Partenaire', 'Autre'];

export function FicheClient({ c }: { c?: Client }) {
  return (
    <Formulaire action={enregistrerClient} bouton={c ? 'Enregistrer' : 'Ajouter le client'}>
      {c && <input type="hidden" name="id" value={c.id} />}
      <div className="grille">
        <label>Nom ou société<input name="nom" defaultValue={c?.nom} required maxLength={200} /></label><label>Téléphone<input name="telephone" type="tel" defaultValue={c?.telephone} /></label>
        <label>E-mail<input name="email" type="email" defaultValue={c?.email} /></label><label>Commune et adresse<input name="adresse" defaultValue={c?.adresse} /></label>
        <label>NIF (si entreprise)<input name="nif" defaultValue={c?.nif} /></label><label>Comment vous a-t-il trouvé ?<select name="source" defaultValue={c?.source}>{SOURCES.map((s) => <option key={s} value={s}>{s || 'Non précisé'}</option>)}</select></label>
      </div>
      <label>Notes<textarea name="notes" rows={3} defaultValue={c?.notes} /></label>
    </Formulaire>
  );
}
