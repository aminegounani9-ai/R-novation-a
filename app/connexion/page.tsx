import type { Metadata } from 'next';
import Link from 'next/link';
import { connecter, deconnecter, inscrire, oublier } from '../actions';
import { Formulaire } from '@/components/formulaire';
import { Icone } from '@/components/icones';
import { configure } from '@/lib/supabase';
import '../gestion/gestion.css';

export const metadata: Metadata = { title: 'Connexion', robots: { index: false } };

export default async function Connexion({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const p = await searchParams;
  const email = <label>Adresse e-mail<input name="email" type="email" autoComplete="email" required /></label>;
  return (
    <main className="connexion">
      <Link href="/" className="retour">‹ Retour au site</Link>
      <div className="carte">
      <span className="logo"><Icone nom="accueil" /></span><h1>Espace de gestion</h1><p>Devis, clients et chantiers, au même endroit.</p>
      {!configure && <p className="avis">La base de données n'est pas encore reliée. Ajoutez les variables indiquées dans le fichier README.</p>}
      {p.refus && <div className="avis"><p>Ce compte n'a pas accès à la gestion. Le propriétaire doit autoriser son adresse e-mail.</p><form action={deconnecter}><button>Changer de compte</button></form></div>}
      {p.confirme && <p className="avis">Si vous venez de confirmer votre adresse, connectez-vous ci-dessous.</p>}
      <Formulaire action={connecter} bouton="Se connecter">{email}<label>Mot de passe<input name="mdp" type="password" autoComplete="current-password" required /></label></Formulaire>
      <details><summary>Première connexion</summary><Formulaire action={inscrire} bouton="Créer mon accès">{email}<label>Mot de passe (10 caractères minimum)<input name="mdp" type="password" autoComplete="new-password" minLength={10} required /></label></Formulaire></details>
      <details><summary>Mot de passe oublié</summary><Formulaire action={oublier} bouton="Recevoir un lien">{email}</Formulaire></details>
      </div>
    </main>
  );
}
