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

## 2026-12-10 — Automatisation badges et certificats

- Ajout du contrôle de présence unifié événements/formations.
- Ajout de `training_attendances` avec RLS.
- Ajout de `check_in_registration(...)` pour le scanner QR et les contrôles manuels.
- Ajout de `evaluate_member_achievements(...)`.
- Attribution automatique des badges selon les critères existants.
- Génération automatique d'un certificat valide lors de la fin d'une formation (`progress = 100` ou `status = completed`).
- Le certificat automatique conserve un numéro unique et un token de vérification.

## Centre de certificats — 2026-12-10

- Page publique `/certificats/:certificateNumber` pour afficher un certificat validé.
- Mise en page officielle imprimable au format A4.
- QR de vérification intégré au certificat.
- Bouton « Imprimer / Enregistrer en PDF » via l'impression native du navigateur.
- L'espace membre « Mes certificats » permet d'ouvrir, imprimer et vérifier chaque certificat valide.
- Vérification publique normalisée et insensible à la casse sur le numéro du certificat.
- Migration: `202612100003_certificate_center.sql`.

## Centre de certificats — 2026-12-10

- Page publique `/certificats/:certificateNumber` pour afficher un certificat validé.
- Mise en page officielle imprimable au format A4.
- QR de vérification intégré au certificat.
- Bouton « Imprimer / Enregistrer en PDF » via l'impression native du navigateur.
- L'espace membre « Mes certificats » permet d'ouvrir, imprimer et vérifier chaque certificat valide.
- Vérification publique normalisée et insensible à la casse sur le numéro du certificat.
- Migration: `202612100003_certificate_center.sql`.

## Notifications — 2026-12-10
- Centre membre `/notifications` fonctionnel avec liste, filtres Toutes/Non lues et marquage lu.
- Compteur de notifications non lues dans l'en-tête et menu mobile.
- Mise à jour temps réel via Supabase Realtime.
- Notifications système pour inscriptions événement/formation, présence, badge obtenu et certificat émis.
- Notification manuelle administration conservée.
- Migration: `202612100004_notifications_center.sql`.

## 2026-12-10 — Rappels et communications
- Centre de notifications enrichi avec historique administratif.
- Recherche et filtres par membre, type et état lu/non lu.
- Rappels in-app préparables à 24 h et 1 h pour les inscriptions aux événements et formations.
- RPC `send_upcoming_event_reminders`.
- RPC `send_upcoming_training_reminders`.
- RPC `send_all_upcoming_reminders`.
- Rappels idempotents via une clé dans `notifications.data`.
- Métadonnée `channel=in_app` prévue pour préparer ultérieurement l'envoi email.

## Distribution email — 2026-12-10
- File `email_deliveries` pour tracer pending/sending/sent/failed.
- Chaque notification créée est automatiquement mise en file email.
- Edge Function `send-notification-emails` pour distribuer la file via Resend.
- Administration: bouton d'envoi, filtres par état email et historique des erreurs.
- Secrets requis côté Supabase: `RESEND_API_KEY`, `EMAIL_FROM`, `PUBLIC_SITE_URL`.
