import type { Metadata } from 'next';
import { changerMotDePasse } from '@/app/actions';
import { Formulaire } from '@/components/formulaire';

export const metadata: Metadata = { title: 'Mot de passe' };

export default function Compte() {
  return <><div className="titre"><h1>Changer le mot de passe</h1></div><Formulaire action={changerMotDePasse} bouton="Changer" vider><label className="seul">Nouveau mot de passe (10 caractères minimum)<input name="mdp" type="password" autoComplete="new-password" minLength={10} required /></label></Formulaire></>;
}
