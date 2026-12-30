import { reponsePdf } from '@/lib/pdf';
import { documentPartage } from '@/lib/public';

export async function GET(_: Request, { params }: { params: Promise<{ jeton: string }> }) {
  const p = await documentPartage((await params).jeton);
  return p ? reponsePdf(p) : new Response('Document introuvable', { status: 404 });
}
