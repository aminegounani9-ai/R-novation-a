'use client';

import { useRef, useState, useTransition } from 'react';

/** Bouton de suppression avec confirmation. */
export function Confirmer({ question, action, children = 'Supprimer' }: { question: string; action: () => Promise<void>; children?: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [attente, demarrer] = useTransition();
  const [erreur, setErreur] = useState(false);
  return (
    <>
      <button type="button" className="danger" onClick={() => { setErreur(false); ref.current?.showModal(); }}>{children}</button>
      <dialog ref={ref}>
        <p>{question}</p>{erreur && <p className="erreur" role="alert">La suppression a échoué. Réessayez.</p>}
        <div className="rang">
          <button type="button" className="danger" disabled={attente} onClick={() => demarrer(async () => {
            try { await action(); ref.current?.close(); } catch (e) {
              if (e instanceof Error && 'digest' in e && String(e.digest).startsWith('NEXT_REDIRECT')) throw e;
              setErreur(true);
            }
          })}>{children}</button>
          <button type="button" onClick={() => ref.current?.close()}>Annuler</button>
        </div>
      </dialog>
    </>
  );
}
