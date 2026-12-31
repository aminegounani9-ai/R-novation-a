# Application de rénovation

Site public et gestion des devis pour une entreprise de rénovation en Algérie.

| Partie | Adresse | Pour qui |
|---|---|---|
| Site, en français et en arabe | `/` et `/ar` | Visiteurs : calcul de surface, demande de devis par WhatsApp |
| Réalisations avant et après | `/realisations` | Visiteurs |
| Devis ou proforma en ligne, avec PDF | `/p/…` | Le client qui a reçu le lien secret |
| Gestion | `/gestion` | Vous : devis, proformas, paiements, clients, demandes, prix, photos |

Vos coûts et votre marge ne sont jamais envoyés au client.

## Mise en service

1. **Base de données.** Dans un projet Supabase, exécutez dans l'ordre les fichiers de `supabase/migrations` (SQL Editor). Pour une base déjà installée, exécutez seulement les nouveaux fichiers (par exemple `20261231090000_utilisateurs.sql` pour la gestion des utilisateurs).
2. **Accès.** Dans l'éditeur SQL de Supabase, autorisez votre adresse, en minuscules, **avant** de créer votre compte :
   ```sql
   insert into private.acces (email, role) values ('vous@exemple.com', 'admin');
   ```
   Ensuite, le propriétaire ajoute ou retire les autres utilisateurs depuis l'application (*Plus*, *Utilisateurs*). Une personne non autorisée peut créer un compte, mais elle ne voit aucune donnée.
3. **Variables.** `.env.production` contient l'adresse et la clé publique du projet Supabase. Pour un autre projet, remplacez-les. En local, copiez `.env.example` vers `.env.local`.
4. **Hébergement sur Cloudflare Workers** (le forfait gratuit autorise l'usage commercial). Dans Cloudflare : *Workers & Pages*, *Create*, *Import a repository*, choisissez ce dépôt, puis :
   - Build command : `npx opennextjs-cloudflare build`
   - Deploy command : `npx opennextjs-cloudflare deploy`
   - Si les mises à jour ne sont plus publiées et que Cloudflare affiche « disconnected from your Git account », redonnez l'accès au dépôt dans GitHub (*Settings*, *Applications*, *Cloudflare Workers and Pages*, *Configure*).
5. **Adresse du site.** Dans Supabase, *Authentication*, *URL Configuration* : mettez l'adresse du site (par exemple `https://r-novation-a.votre-nom.workers.dev`) dans *Site URL*, et ajoutez `https://r-novation-a.votre-nom.workers.dev/**` aux *Redirect URLs*.
6. Ouvrez `/connexion`, choisissez « Première connexion », puis remplissez **Entreprise**.

Bon à savoir :
- Les PDF sont fabriqués dans le navigateur, car Cloudflare n'autorise pas ce calcul côté serveur.
- Sans serveur d'e-mail configuré, Supabase n'envoie les e-mails de confirmation qu'aux membres de l'organisation Supabase, et quelques-uns par heure.
- L'offre gratuite de Supabase met un projet en pause après une période sans activité et ne fournit pas de sauvegarde automatique. Gardez une copie PDF des documents importants.

## Développement

```bash
npm install
npm run dev         # http://localhost:3000
npm run typecheck
npm test
npm run build
npm run cf:preview   # version Cloudflare, sur http://localhost:8787
DATABASE_URL=postgres://… supabase/tests/lancer.sh   # droits d'accès, sur une base vide et jetable
```

Next.js, React, Supabase (PostgreSQL) et `@react-pdf/renderer`. Les calculs sont dans `lib/calcul.ts`, les textes du site dans `lib/textes.ts`, le modèle PDF dans `components/feuille-pdf.tsx` (le PDF est fabriqué dans le navigateur).

Les polices Archivo et Cairo sont distribuées sous licence SIL Open Font License 1.1, voir `public/polices/LICENCES.txt`.
