'use client';

import { startTransition, useActionState, useEffect, useRef } from 'react';
import type { Etat } from '@/app/actions';

/** Formulaire relié à une action serveur. Garde la saisie en cas d'erreur. */
export function Formulaire({ action, children, bouton = 'Enregistrer', className, vider }: {
  action: (etat: Etat, f: FormData) => Promise<Etat>; children: React.ReactNode; bouton?: string; className?: string; vider?: boolean;
}) {
  const [etat, agir, attente] = useActionState(action, null);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => { if (vider && etat?.ok) ref.current?.reset(); }, [etat, vider]);
  return (
    <form ref={ref} className={className} onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); startTransition(() => agir(f)); }}>
      {children}
      <div className="rang valider"><button className="or" disabled={attente}>{attente ? 'Un instant…' : bouton}</button><p role="status" className={etat?.erreur ? 'erreur' : 'ok'}>{!attente && (etat?.erreur ?? etat?.ok)}</p></div>
    </form>
  );
}
