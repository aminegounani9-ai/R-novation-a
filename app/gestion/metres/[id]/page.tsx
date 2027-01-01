import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { EditeurMetre } from '@/components/editeur-metre';
import { aujourdhui, dateFr } from '@/lib/format';
import type { Piece } from '@/lib/metre';
import { lire, membre } from '@/lib/supabase';
import type { Prestation } from '@/lib/types';

export const metadata: Metadata = { title: 'Métré' };

export default async function Metre({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { db, entreprise } = await membre();
  const [m, prestations, clients] = await Promise.all([
    db.from('metres').select('*').eq('id', id).maybeSingle(),
    db.from('prestations').select('*').order('designation'),
    db.from('clients').select('id, nom, adresse').order('nom'),
  ]);
  const metre = lire<{ id: string; nom: string; client_id: string | null; client_nom: string; adresse: string; pieces: Piece[]; ajustement_pct: number; document_id: string | null } | null>(m);
  if (!metre) notFound();
  return <EditeurMetre metre={metre} prestations={lire<Prestation[]>(prestations)} clients={lire<{ id: string; nom: string; adresse: string }[]>(clients)} entreprise={entreprise.nom} date={dateFr(aujourdhui())} />;
}
