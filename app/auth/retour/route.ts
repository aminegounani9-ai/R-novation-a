import { NextResponse, type NextRequest } from 'next/server';
import { clientSession, configure } from '@/lib/supabase';

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get('code');
  const compte = request.nextUrl.searchParams.get('suite') === '/gestion/compte';
  const ok = configure && code && !(await (await clientSession()).auth.exchangeCodeForSession(code)).error;
  return NextResponse.redirect(new URL(ok ? (compte ? '/gestion/compte' : '/gestion') : '/connexion?confirme=1', request.url));
}
