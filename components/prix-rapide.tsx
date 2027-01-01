'use client';

import { useState, useTransition } from 'react';
import { changerPrix } from '@/app/gestion/actions';
import { lireNombre } from '@/lib/calcul';

/** Prix modifiable directement dans la liste : enregistré dès qu'on quitte le champ ou qu'on appuie sur Entrée. */
export function PrixRapide({ id, prix, unite, nom }: { id: string; prix: number; unite: string; nom: string }) {
  const [texte, setTexte] = useState(String(prix).replace('.', ','));
  const [base, setBase] = useState(prix);
  const [etat, setEtat] = useState<'' | 'ok' | 'erreur'>('');
  const [attente, demarrer] = useTransition();
  const valider = () => {
    const n = lireNombre(texte);
    if (n === null) { setEtat('erreur'); return; }
    if (n === base) return;
    demarrer(async () => { const r = await changerPrix(id, n); if (r?.ok) { setBase(n); setEtat('ok'); setTimeout(() => setEtat(''), 1800); } else setEtat('erreur'); });
  };
  return (
    <label className={`prix-rapide ${etat}`}>
      <span className="cache">Prix de {nom}</span>
      <span className="avec-suffixe">
        <input inputMode="decimal" value={texte} onChange={(e) => { setTexte(e.target.value); setEtat(''); }} onBlur={valider} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); (e.target as HTMLInputElement).blur(); } }} aria-invalid={etat === 'erreur'} />
        <span aria-hidden="true">DA/{unite}</span>
      </span>
      <span className="prix-etat" role="status">{attente ? '…' : etat === 'ok' ? '✓ Enregistré' : etat === 'erreur' ? 'Nombre invalide' : ''}</span>
    </label>
  );
}
