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

1. **Base de données.** Dans un projet Supabase, exécutez dans l'ordre les fichiers de `supabase/migrations`.
2. **Accès.** Dans l'éditeur SQL de Supabase, autorisez votre adresse, en minuscules, **avant** de créer votre compte :
   ```sql
   insert into private.acces values ('vous@exemple.com');
   ```
   Les autres personnes peuvent créer un compte, mais elles ne voient aucune donnée.
3. **Variables.** Copiez `.env.example` vers `.env.local` et remplissez-le. Mettez les mêmes variables dans l'hébergeur.
4. **Adresse du site.** Dans Supabase, Authentication, URL Configuration : mettez l'adresse du site dans *Site URL* et ajoutez `https://votre-site/auth/retour**` aux *Redirect URLs*.
5. **Hébergement.** Importez ce dépôt dans Vercel, qui reconnaît Next.js sans réglage. Le forfait gratuit de Vercel est réservé à un usage non commercial : pour l'activité, prévoyez un forfait payant ou un autre hébergeur Node.js.
6. Ouvrez `/connexion`, choisissez « Première connexion », puis remplissez **Entreprise**.

L'offre gratuite de Supabase met un projet en pause après une période sans activité et ne fournit pas de sauvegarde automatique. Gardez une copie PDF des documents importants.

## Développement

```bash
npm install
npm run dev         # http://localhost:3000
npm run typecheck
npm test
npm run build
DATABASE_URL=postgres://… supabase/tests/lancer.sh   # droits d'accès, sur une base vide et jetable
```

Next.js, React, Supabase (PostgreSQL) et `@react-pdf/renderer`. Les calculs sont dans `lib/calcul.ts`, les textes du site dans `lib/textes.ts`, le modèle PDF dans `lib/pdf.tsx`.

Les polices Archivo et Cairo sont distribuées sous licence SIL Open Font License 1.1, voir `assets/fonts/LICENCES.txt`.
