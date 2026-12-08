# TCC-UAM — Plateforme communautaire full-stack

Plateforme SPA React + TypeScript + Vite + Tailwind + Supabase pour **Tech Campus Club — Université Abdou Moumouni**.

## Architecture
- React/TypeScript/Vite
- React Router
- TanStack Query
- React Hook Form / Zod (extensible sur les formulaires complexes)
- Supabase Auth + Google OAuth
- PostgreSQL + RLS + RPC
- Supabase Storage / Realtime / Edge Functions
- QR Code et scanner caméra prévus dans l'intégration scanner

## 1. Installation
```bash
npm install
cp .env.example .env
npm run dev
```
Renseigner `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY`.

## 2. Supabase
Installer le CLI Supabase, créer le projet, puis appliquer les migrations :
```bash
supabase login
supabase link --project-ref VOTRE_PROJECT_REF
supabase db push
supabase functions deploy register-event
supabase functions deploy check-in
supabase functions deploy issue-certificate
```
Puis exécuter le seed de développement :
```bash
supabase db seed
```

## 3. Google OAuth
Dans Supabase Auth > Providers > Google, renseigner les identifiants OAuth et autoriser l'URL de callback du projet. En production, configurer également l'URL de redirection du site.

## 4. Sécurité
La `SUPABASE_SERVICE_ROLE_KEY` n'est jamais exposée au frontend. Les opérations critiques utilisent RLS/RPC/Edge Functions. Les identifiants publics et numéros de certificats sont générés côté PostgreSQL.

## 5. Modèle métier
Le schéma couvre : profils, identifiants TCC-UAM, rôles, années académiques, Core Teams, commissions, activités, événements, inscriptions, QR tokens, présences, bénévolat, badges, contributions, formations, certificats, notifications et audit logs.

## 6. Parcours principal
Visiteur → compte → profil → identifiant TCC-UAM → événement → inscription transactionnelle → QR → présence → badge → formation → certificat → vérification publique.

## 7. Historique
Les Core Teams et données historiques utilisent les années académiques et ne doivent pas être supprimées automatiquement. Les suppressions sensibles utilisent `deleted_at` lorsque pertinent.

## 8. Production
Avant production : configurer Storage policies, emails transactionnels, domaine, Google OAuth, rate limiting, monitoring, tests E2E, CSP, sauvegardes et audit sécurité.


### Liens de profil
Les profils utilisent `social_links.user_id` avec les plateformes `github`, `portfolio`, `linkedin`, `facebook` et `website`. Les interfaces membre, profil, profil public et administration utilisent cette même structure.
