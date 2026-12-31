'use client';

import { useOptimistic, useTransition } from 'react';
import { statutDemande } from '@/app/gestion/actions';
import { STATUTS_DEMANDE, type StatutDemande } from '@/lib/types';

export function ChoixStatut({ id, statut }: { id: string; statut: StatutDemande }) {
  const [, demarrer] = useTransition();
  const [vu, voir] = useOptimistic(statut);
  return <label>Suivi<select value={vu} onChange={(e) => { const s = e.target.value as StatutDemande; demarrer(async () => { voir(s); await statutDemande(id, s); }); }}>{Object.entries(STATUTS_DEMANDE).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>;
}
