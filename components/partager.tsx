'use client';

import { useState } from 'react';
import { Icone } from './icones';

/** Envoi d'un lien : WhatsApp, partage du téléphone ou copie. */
export function Partager({ lien, texte }: { lien: string; texte: string }) {
  const [copie, setCopie] = useState(false);
  return (
    <div className="rang">
      <a className="btn" href={`https://wa.me/?text=${encodeURIComponent(texte)}`} target="_blank" rel="noopener"><Icone nom="whatsapp" />WhatsApp</a>
      <button type="button" onClick={async () => {
        if (navigator.share) { try { await navigator.share({ text: texte }); return; } catch { return; } }
        await navigator.clipboard.writeText(lien); setCopie(true); setTimeout(() => setCopie(false), 2500);
      }}><Icone nom="lien" />{copie ? 'Lien copié' : 'Partager le lien'}</button>
    </div>
  );
}
