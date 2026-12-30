import 'server-only';
import type { DocLignes } from '@/components/liste-documents';
import { lire, membre } from './supabase';
import type { Doc, Ligne, Paiement } from './types';

type Page = PromiseLike<{ data: unknown; error: { message: string } | null }>;
/** L'API renvoie au plus 1000 lignes par appel : on lit toutes les pages. */
async function tout<T>(page: (de: number, a: number) => Page): Promise<T[]> {
  const r: T[] = [];
  for (;;) {
    const p = lire<T[]>(await page(r.length, r.length + 999));
    r.push(...p);
    if (p.length < 1000) return r;
  }
}

export async function documentsComplets(client?: string): Promise<DocLignes[]> {
  const { db } = await membre();
  const [docs, lignes] = await Promise.all([
    tout<Doc>((a, b) => { const q = db.from('documents').select('*'); return (client ? q.eq('client_id', client) : q).order('cree_le', { ascending: false }).order('id').range(a, b); }),
    tout<Ligne & { document_id: string }>((a, b) => db.from('lignes').select('*').order('id').range(a, b)),
  ]);
  const par = Map.groupBy(lignes, (l) => l.document_id);
  return docs.map((d) => ({ ...d, lignes: par.get(d.id) ?? [] }));
}

export async function tousPaiements() {
  const { db } = await membre();
  return tout<Paiement>((a, b) => db.from('paiements').select('*').order('id').range(a, b));
}
