import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';

/** Renouvelle la session avant chaque page de gestion. Les droits sont vérifiés par la page et par la base. */
export async function proxy(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, cle = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !cle) return NextResponse.next();
  let reponse = NextResponse.next({ request });
  const db = createServerClient(url, cle, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (liste, entetes) => {
        for (const { name, value } of liste) request.cookies.set(name, value);
        reponse = NextResponse.next({ request });
        for (const { name, value, options } of liste) reponse.cookies.set(name, value, options);
        for (const [k, v] of Object.entries(entetes ?? {})) reponse.headers.set(k, v);
      },
    },
  });
  await db.auth.getClaims();
  return reponse;
}

export const config = { matcher: ['/gestion/:path*'] };
