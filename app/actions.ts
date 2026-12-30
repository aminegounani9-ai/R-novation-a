'use server';

import { redirect } from 'next/navigation';
import { clientPublic, clientSession, configure } from '@/lib/supabase';

export type Etat = { erreur?: string; ok?: string } | null;
const texte = (f: FormData, k: string) => String(f.get(k) ?? '').trim();
const site = () => process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

export type NouvelleDemande = { nom: string; telephone: string; commune: string; travaux: string[]; surface: string; debut: string; message: string; piege: string };

/** Garde une trace de la demande ; le message WhatsApp part de toute façon du téléphone du client. */
export async function envoyerDemande(d: NouvelleDemande): Promise<void> {
  if (!configure || d.piege || !Array.isArray(d.travaux)) return;
  const c = (v: unknown, n: number) => String(v ?? '').trim().slice(0, n);
  const { error } = await clientPublic().from('demandes').insert({
    nom: c(d.nom, 120), telephone: c(d.telephone, 40), commune: c(d.commune, 120), travaux: d.travaux.slice(0, 8).map((t) => c(t, 40)),
    surface: c(d.surface, 20), debut: c(d.debut, 60), message: c(d.message, 2000),
  });
  if (error) console.error('Demande de devis non enregistrée :', error.message);
}

export async function connecter(_: Etat, f: FormData): Promise<Etat> {
  if (!configure) return { erreur: "La base de données n'est pas encore reliée à l'application." };
  const { error } = await (await clientSession()).auth.signInWithPassword({ email: texte(f, 'email'), password: String(f.get('mdp') ?? '') });
  if (error) return { erreur: error.code === 'email_not_confirmed' ? "Ouvrez d'abord le lien reçu par e-mail pour confirmer votre adresse." : error.code === 'invalid_credentials' ? 'Adresse e-mail ou mot de passe incorrect.' : 'Connexion impossible pour le moment. Réessayez dans un instant.' };
  redirect('/gestion');
}

export async function inscrire(_: Etat, f: FormData): Promise<Etat> {
  if (!configure) return { erreur: "La base de données n'est pas encore reliée à l'application." };
  const mdp = String(f.get('mdp') ?? '');
  if (mdp.length < 10) return { erreur: 'Choisissez un mot de passe d\'au moins 10 caractères.' };
  const { error } = await (await clientSession()).auth.signUp({ email: texte(f, 'email'), password: mdp, options: { emailRedirectTo: `${site()}/auth/retour` } });
  if (error) return { erreur: error.code === 'weak_password' ? 'Ce mot de passe est trop facile à deviner. Choisissez-en un autre.' : "Le compte n'a pas pu être créé. Vérifiez l'adresse et réessayez." };
  return { ok: 'Ouvrez le lien reçu par e-mail, puis connectez-vous. Seules les adresses autorisées par le propriétaire donnent accès à la gestion.' };
}

export async function oublier(_: Etat, f: FormData): Promise<Etat> {
  if (!configure) return { erreur: "La base de données n'est pas encore reliée à l'application." };
  await (await clientSession()).auth.resetPasswordForEmail(texte(f, 'email'), { redirectTo: `${site()}/auth/retour?suite=/gestion/compte` });
  return { ok: 'Si cette adresse a un compte, un lien vient de lui être envoyé. Ouvrez-le sur ce même appareil.' };
}

export async function deconnecter() {
  await (await clientSession()).auth.signOut({ scope: 'local' });
  redirect('/connexion');
}

export async function changerMotDePasse(_: Etat, f: FormData): Promise<Etat> {
  const mdp = String(f.get('mdp') ?? '');
  if (mdp.length < 10) return { erreur: 'Choisissez un mot de passe d\'au moins 10 caractères.' };
  const { error } = await (await clientSession()).auth.updateUser({ password: mdp });
  return error ? { erreur: "Le mot de passe n'a pas été changé. Reconnectez-vous, puis réessayez." } : { ok: 'Mot de passe changé.' };
}
