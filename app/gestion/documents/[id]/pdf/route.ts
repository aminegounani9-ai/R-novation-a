import { reponsePdf } from '@/lib/pdf';
import { lire, membre } from '@/lib/supabase';
import type { Doc, LignePublique } from '@/lib/types';

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { db, entreprise } = await membre();
  const { id } = await params;
  const document = lire<Doc | null>(await db.from('documents').select('*').eq('id', id).maybeSingle());
  if (!document) return new Response('Document introuvable', { status: 404 });
  const lignes = lire<LignePublique[]>(await db.from('lignes').select('designation, unite, quantite, prix').eq('document_id', id).order('position'));
  return reponsePdf({ document, lignes, entreprise });
}
