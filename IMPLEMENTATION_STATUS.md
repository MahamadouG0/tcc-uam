# TCC-UAM — état d'implémentation

## Réellement connecté à Supabase
- Auth email/mot de passe
- Google OAuth
- Création automatique du profil après `auth.users`
- Identifiant public TCC-UAM généré côté PostgreSQL
- Rôles et contrôle serveur
- Profils publics
- Années académiques
- Core Team / commissions (schéma + RLS)
- Activités / événements (schéma + lecture publique + écriture staff)
- Inscription événement transactionnelle via RPC
- QR token sécurisé côté serveur
- Présence via QR / public ID / téléphone via RPC (événements + formations)
- Badges + attribution à compléter par worker/trigger métier
- Formations / inscriptions / tickets QR / présence
- Certificats, numéros uniques, vérification publique
- Génération PDF certificat + QR via Edge Function
- Storage et policies de base
- Notifications / audit logs (schéma + RLS)

## Frontend livré
- SPA responsive
- navigation desktop/mobile
- light/dark mode
- pages publiques
- auth
- dashboard membre
- profil public et édition
- événements et inscription avec QR
- vérification publique des certificats
- administration protégée
- scanner caméra / saisie manuelle

## À configurer dans Supabase avant production
- Google OAuth credentials
- Storage policies complémentaires pour upload staff
- `PUBLIC_SITE_URL`
- `RESEND_API_KEY` et `EMAIL_FROM` pour les emails
- domaines/redirect URLs
- sauvegardes, rate limiting, monitoring

## À compléter avant mise en production
- UI CRUD complète de toutes les sections admin
- attribution automatique des badges par job/trigger métier
- génération/gestion des emails transactionnels par workflow
- tests E2E et audit sécurité
- pagination avancée et filtres admin
- OpenGraph dynamique côté serveur si SEO social avancé requis

## Dernière amélioration — administration des participations
- `/admin/participations` centralise désormais les présences validées des événements et des formations.
- Recherche par membre, identifiant public, email ou contenu.
- Filtres par type de contenu et méthode de contrôle.
- Compteurs Total / Événements / Formations / QR.
- Export CSV unifié.
- Actualisation manuelle des données.
- Affichage du nom complet, identifiant public, contenu, présence, méthode et date/heure.

## Dernière amélioration — contrôle de présence unifié
- `/admin/presence` devient un espace complet de contrôle et d'historique.
- Sélection du type Événement / Formation et du contenu concerné.
- Contrôle manuel par QR/token, identifiant public ou téléphone.
- Historique unifié des contrôles avec membre, contenu, type, date/heure, méthode et statut.
- Nouvelle table `training_attendances` pour distinguer correctement inscription et présence aux formations.
- Nouvelle RPC `check_in_registration` pour centraliser le contrôle de présence des événements et formations.
- Le scanner caméra `/scanner` utilise désormais la RPC unifiée et peut contrôler les tickets des deux types de contenu.
