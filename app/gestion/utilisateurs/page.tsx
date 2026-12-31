import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { ajouterUtilisateur, retirerUtilisateur } from '../actions';
import { Confirmer } from '@/components/confirmer';
import { Formulaire } from '@/components/formulaire';
import { Partager } from '@/components/partager';
import { lire, membre } from '@/lib/supabase';
import { adresseSite } from '@/lib/site';

export const metadata: Metadata = { title: 'Utilisateurs' };
type Utilisateur = { email: string; nom: string; role: 'admin' | 'membre'; ajoute_le: string; actif: boolean; vu_le: string | null };
const date = (s: string) => new Date(s).toLocaleDateString('fr-DZ', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Africa/Algiers' });

export default async function Utilisateurs() {
  const { db, admin, email: moi } = await membre();
  if (!admin) redirect('/gestion');
  const liste = lire<Utilisateur[]>(await db.rpc('utilisateurs'));
  const lien = `${await adresseSite()}/connexion`;
  return (
    <>
      <div className="titre"><div><h1>Utilisateurs</h1><p className="note">Les personnes qui peuvent ouvrir l'application. Vous seul gérez cette liste.</p></div></div>
      <ul className="personnes">
        {liste.map((u) => (
          <li key={u.email}>
            <span className="avatar" aria-hidden="true">{(u.nom || u.email).slice(0, 1).toUpperCase()}</span>
            <div><b>{u.nom || u.email.split('@')[0]}</b><span className="note">{u.email}</span>
              <span className="note">{u.actif ? (u.vu_le ? `Dernière connexion le ${date(u.vu_le)}` : 'Compte actif') : 'Doit créer son mot de passe'}</span></div>
            <span className={`etat ${u.role}`}>{u.role === 'admin' ? 'Propriétaire' : 'Équipe'}</span>
            {u.email !== moi && <Confirmer question={`Retirer l'accès de ${u.nom || u.email} ? Cette personne ne pourra plus ouvrir l'application.`} action={retirerUtilisateur.bind(null, u.email)}>Retirer</Confirmer>}
          </li>
        ))}
      </ul>
      <h2>Ajouter un utilisateur</h2>
      <Formulaire action={ajouterUtilisateur} bouton="Ouvrir l'accès" vider>
        <div className="grille">
          <label>Nom<input name="nom" autoComplete="off" placeholder="Karim" /></label>
          <label>Adresse e-mail<input name="email" type="email" autoComplete="off" required /></label>
          <label>Rôle<select name="role" defaultValue="membre"><option value="membre">Équipe : devis, clients, demandes</option><option value="admin">Propriétaire : tout, plus les utilisateurs</option></select></label>
        </div>
      </Formulaire>
      <div className="avis etapes-acces">
        <p><b>Ensuite, envoyez-lui ce lien.</b> Il choisit « Première connexion », écrit la même adresse e-mail et crée son mot de passe.</p>
        <Partager lien={lien} texte={`Voici l'accès à notre application de gestion : ${lien} (choisir « Première connexion » avec votre e-mail).`} />
      </div>
    </>
  );
}
