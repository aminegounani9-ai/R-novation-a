import 'server-only';
import { headers } from 'next/headers';

/** Adresse publique du site : la variable si elle est remplie, sinon celle de la requête en cours. */
export async function adresseSite() {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, '');
  const h = await headers();
  const hote = h.get('x-forwarded-host') ?? h.get('host') ?? 'localhost:3000';
  return `${h.get('x-forwarded-proto') ?? (hote.startsWith('localhost') ? 'http' : 'https')}://${hote}`;
}
