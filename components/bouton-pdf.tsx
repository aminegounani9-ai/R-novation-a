'use client';

import { useState } from 'react';
import type { Partage } from '@/lib/types';

/** Fabrique le PDF sur l'appareil, puis le télécharge. */
export function BoutonPdf({ partage, className = 'btn', children = 'PDF' }: { partage: Partage; className?: string; children?: React.ReactNode }) {
  const [etat, setEtat] = useState<'' | 'attente' | 'erreur'>('');
  async function telecharger() {
    setEtat('attente');
    try {
      const [{ pdf }, { Feuille }] = await Promise.all([import('@react-pdf/renderer'), import('./feuille-pdf')]);
      const blob = await pdf(<Feuille {...partage} />).toBlob();
      const url = URL.createObjectURL(blob), a = document.createElement('a');
      a.href = url; a.download = `${partage.document.numero} ${partage.document.client_nom}`.trim() + '.pdf';
      document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
      setEtat('');
    } catch (e) { console.error(e); setEtat('erreur'); }
  }
  return (
    <>
      <button type="button" className={className} onClick={telecharger} disabled={etat === 'attente'}>{etat === 'attente' ? 'Préparation…' : children}</button>
      {etat === 'erreur' && <span className="erreur" role="alert">Le PDF n'a pas pu être créé. Réessayez.</span>}
    </>
  );
}
