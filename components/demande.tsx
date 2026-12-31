'use client';

import { useState } from 'react';
import { envoyerDemande } from '@/app/actions';
import { lienWhatsApp } from '@/lib/format';
import type { Textes } from '@/lib/textes';
import { TRAVAUX } from '@/lib/types';

export function FormulaireDemande({ t, whatsapp }: { t: Textes; whatsapp: string }) {
  const [choix, setChoix] = useState<number[]>([]);
  const [f, setF] = useState({ nom: '', telephone: '', commune: '', surface: '', debut: '0', message: '', piege: '' });
  const [erreur, setErreur] = useState(false);
  const champ = (k: keyof typeof f) => ({ value: f[k], onChange: (e: { target: { value: string } }) => { setF({ ...f, [k]: e.target.value }); setErreur(false); } });
  const lignes = [[1, choix.map((i) => t.travaux[i]).join(', ')], [2, f.nom.trim()], [3, f.commune.trim()], [4, f.surface.trim() && `${f.surface.trim()} m²`], [5, t.debuts[Number(f.debut)]], [6, f.message.trim()]] as const;
  const texte = [t.message[0], '', ...lignes.filter(([, v]) => v).map(([i, v]) => `${t.message[i]} : ${v}`), '', t.message[7]].join('\n');

  function envoyer(e: React.MouseEvent) {
    if (!choix.length || !f.commune.trim()) { e.preventDefault(); setErreur(true); return; }
    // Le lien ouvre WhatsApp ; la demande est aussi gardée dans l'espace de gestion, en français.
    void envoyerDemande({ ...f, debut: ['Dès que possible', 'Dans le mois', 'Dans 2 à 3 mois', 'Se renseigne'][Number(f.debut)], travaux: (choix.includes(TRAVAUX.length - 1) ? [TRAVAUX.length - 1] : choix).map((i) => TRAVAUX[i]) }).catch(() => {});
  }
  return (
    <form onSubmit={(e) => e.preventDefault()} noValidate>
      <fieldset className="w"><legend>{t.qTravaux}</legend><div className="choix">
        {t.travaux.map((w, i) => <label key={i}><input type="checkbox" checked={choix.includes(i)} onChange={(e) => { setChoix(e.target.checked ? [...choix, i].sort() : choix.filter((x) => x !== i)); setErreur(false); }} />{w}</label>)}
      </div></fieldset>
      <label>{t.qNom}<input autoComplete="name" maxLength={120} {...champ('nom')} /></label>
      <label>{t.qTel}<input type="tel" autoComplete="tel" maxLength={40} {...champ('telephone')} /></label>
      <label>{t.qCommune}<input autoComplete="address-level2" maxLength={120} {...champ('commune')} /></label>
      <label>{t.qSurface}<input inputMode="numeric" maxLength={20} {...champ('surface')} /></label>
      <label className="w">{t.qDebut}<select {...champ('debut')}>{t.debuts.map((d, i) => <option key={i} value={i}>{d}</option>)}</select></label>
      <label className="w">{t.qMessage}<textarea rows={3} maxLength={2000} {...champ('message')} /></label>
      <label className="piege" aria-hidden="true">Site<input tabIndex={-1} autoComplete="off" {...champ('piege')} /></label>
      {erreur && <p className="erreur w" role="alert">{t.erreur}</p>}
      <a className="btn envoyer w" href={lienWhatsApp(whatsapp, texte)} target="_blank" rel="noopener" onClick={envoyer}>{t.continuer}</a>
    </form>
  );
}
