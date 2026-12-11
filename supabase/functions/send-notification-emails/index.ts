import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { cors } from '../_shared/cors.ts';

const supabaseUrl = Deno.env.get('SUPABASE_URL')!;

// Supabase recommande désormais les nouvelles clés.
// Les anciennes clés restent utilisées comme fallback
// pour conserver la compatibilité avec la configuration existante.
const publishableKeys = Deno.env.get('SUPABASE_PUBLISHABLE_KEYS');
const secretKeys = Deno.env.get('SUPABASE_SECRET_KEYS');

function getDefaultKey(value: string | undefined): string | undefined {
  if (!value) return undefined;

  try {
    const parsed = JSON.parse(value);

    if (
      parsed &&
      typeof parsed === 'object' &&
      typeof parsed.default === 'string'
    ) {
      return parsed.default;
    }
  } catch (error) {
    console.error(
      '[email] Impossible de lire la clé Supabase:',
      error instanceof Error ? error.message : String(error),
    );
  }

  return undefined;
}

const anonKey =
  getDefaultKey(publishableKeys) ||
  Deno.env.get('SUPABASE_ANON_KEY');

const serviceRoleKey =
  getDefaultKey(secretKeys) ||
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

const resendKey = Deno.env.get('RESEND_API_KEY');

const from = Deno.env.get('EMAIL_FROM');

const publicSite =
  Deno.env.get('PUBLIC_SITE_URL') || supabaseUrl;

/**
 * Réponse JSON standardisée.
 */
function json(
  data: unknown,
  status = 200,
) {
  return new Response(
    JSON.stringify(data),
    {
      status,
      headers: {
        ...cors,
        'Content-Type': 'application/json',
      },
    },
  );
}

/**
 * Échappement HTML pour éviter l'injection
 * dans les emails HTML.
 */
function esc(value: unknown) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

/**
 * Génération du contenu HTML de l'email.
 */
function emailHtml(
  title: string,
  message: string,
  site: string,
) {
  const safeTitle = esc(title);

  const safeMessage = esc(message)
    .replaceAll('\n', '<br/>');

  const safeSite = esc(site);

  return `<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta
    name="viewport"
    content="width=device-width,initial-scale=1"
  >
  <title>${safeTitle}</title>
</head>

<body
  style="
    margin:0;
    background:#f5f5f7;
    font-family:Arial,sans-serif;
    color:#18181b;
  "
>
  <div
    style="
      max-width:620px;
      margin:32px auto;
      background:#fff;
      border-radius:18px;
      padding:32px;
      box-shadow:0 4px 20px rgba(0,0,0,.06);
    "
  >
    <div
      style="
        font-weight:800;
        font-size:20px;
        color:#d4145a;
      "
    >
      TECH CAMPUS CLUB — UAM
    </div>

    <h1
      style="
        font-size:24px;
        margin:24px 0 12px;
      "
    >
      ${safeTitle}
    </h1>

    <p
      style="
        font-size:15px;
        line-height:1.7;
      "
    >
      ${safeMessage}
    </p>

    <div style="margin-top:28px">
      <a
        href="${safeSite}"
        style="
          display:inline-block;
          padding:11px 16px;
          border-radius:10px;
          background:#18181b;
          color:#fff;
          text-decoration:none;
        "
      >
        Ouvrir TCC-UAM
      </a>
    </div>

    <p
      style="
        margin-top:32px;
        font-size:12px;
        color:#71717a;
      "
    >
      Ce message a été envoyé automatiquement
      par la plateforme TCC-UAM.
    </p>
  </div>
</body>
</html>`;
}

Deno.serve(async (req) => {
  /**
   * CORS preflight.
   */
  if (req.method === 'OPTIONS') {
    return new Response(
      'ok',
      {
        headers: cors,
      },
    );
  }

  try {
    console.log('[email] Fonction démarrée');

    /**
     * Vérification des clés Supabase.
     */
    if (!anonKey) {
      console.error(
        '[email] Clé publishable/anon Supabase absente',
      );

      return json(
        {
          ok: false,
          error:
            'SUPABASE_PUBLISHABLE_KEY_NOT_CONFIGURED',
        },
        500,
      );
    }

    if (!serviceRoleKey) {
      console.error(
        '[email] Clé secret/service-role Supabase absente',
      );

      return json(
        {
          ok: false,
          error:
            'SUPABASE_SECRET_KEY_NOT_CONFIGURED',
        },
        500,
      );
    }

    /**
     * Vérification Resend.
     */
    if (!resendKey) {
      console.error(
        '[email] RESEND_API_KEY absente',
      );

      return json(
        {
          ok: false,
          error:
            'RESEND_API_KEY_NOT_CONFIGURED',
        },
        500,
      );
    }

    /**
     * Vérification de l'expéditeur.
     */
    if (!from) {
      console.error(
        '[email] EMAIL_FROM absent',
      );

      return json(
        {
          ok: false,
          error:
            'EMAIL_FROM_NOT_CONFIGURED',
        },
        500,
      );
    }

    /**
     * Récupération du JWT utilisateur.
     */
    const auth = req.headers.get(
      'Authorization',
    );

    if (!auth) {
      console.error(
        '[email] Authorization absente',
      );

      return json(
        {
          ok: false,
          error: 'AUTH_REQUIRED',
        },
        401,
      );
    }

    console.log(
      '[email] Authentification utilisateur...',
    );

    /**
     * Client Supabase avec le JWT
     * de l'utilisateur connecté.
     *
     * Ce client est utilisé notamment pour
     * appeler is_staff() avec le contexte
     * auth.uid() du demandeur.
     */
    const userClient = createClient(
      supabaseUrl,
      anonKey,
      {
        global: {
          headers: {
            Authorization: auth,
          },
        },
      },
    );

    /**
     * Récupération de l'utilisateur connecté.
     */
    const {
      data: { user },
      error: userError,
    } = await userClient.auth.getUser();

    if (userError) {
      console.error(
        '[email] Erreur auth:',
        userError.message,
      );

      return json(
        {
          ok: false,
          error: 'AUTH_INVALID',
          detail: userError.message,
        },
        401,
      );
    }

    if (!user) {
      console.error(
        '[email] Aucun utilisateur authentifié',
      );

      return json(
        {
          ok: false,
          error: 'AUTH_REQUIRED',
        },
        401,
      );
    }

    console.log(
      '[email] Utilisateur authentifié:',
      user.id,
    );

    /**
     * Client admin.
     *
     * Il sert uniquement aux opérations
     * nécessitant les privilèges administratifs.
     */
    const admin = createClient(
      supabaseUrl,
      serviceRoleKey,
    );

    /**
     * Vérification du rôle staff.
     *
     * IMPORTANT :
     * on utilise userClient et non admin.
     *
     * Cela permet à is_staff() d'utiliser
     * auth.uid() correspondant à l'utilisateur
     * actuellement connecté.
     */
    console.log(
      '[email] Vérification du rôle staff...',
    );

    const {
      data: staff,
      error: staffError,
    } = await userClient.rpc('is_staff');

    if (staffError) {
      console.error(
        '[email] RPC is_staff:',
        staffError.message,
      );

      return json(
        {
          ok: false,
          error: 'STAFF_CHECK_FAILED',
          detail: staffError.message,
        },
        500,
      );
    }

    if (!staff) {
      console.error(
        '[email] Utilisateur non autorisé:',
        user.id,
      );

      return json(
        {
          ok: false,
          error: 'FORBIDDEN',
        },
        403,
      );
    }

    console.log(
      '[email] Utilisateur autorisé comme staff:',
      user.id,
    );

    /**
     * Lecture du corps de la requête.
     */
    const body = await req
      .json()
      .catch(() => ({}));

    /**
     * Nombre maximum d'emails à traiter.
     *
     * Minimum : 1
     * Maximum : 100
     * Valeur par défaut : 25
     */
    const limit = Math.min(
      Math.max(
        Number(body.limit || 25),
        1,
      ),
      100,
    );

    console.log(
      `[email] Recherche de ${limit} email(s) pending...`,
    );

    /**
     * Récupération de la file d'emails.
     */
    const {
      data: deliveries,
      error: loadError,
    } = await admin
      .from('email_deliveries')
      .select(
        'id,notification_id,user_id,attempts',
      )
      .eq(
        'status',
        'pending',
      )
      .order(
        'created_at',
        {
          ascending: true,
        },
      )
      .limit(limit);

    if (loadError) {
      console.error(
        '[email] Chargement email_deliveries:',
        loadError.message,
      );

      return json(
        {
          ok: false,
          error:
            'DELIVERIES_LOAD_FAILED',
          detail:
            loadError.message,
        },
        500,
      );
    }

    console.log(
      `[email] ${deliveries?.length || 0} livraison(s) trouvée(s).`,
    );

    let sent = 0;
    let failed = 0;
    let skipped = 0;

    /**
     * Traitement des emails.
     */
    for (const delivery of deliveries || []) {
      /**
       * Tentative de réservation de la livraison.
       *
       * pending -> sending
       */
      const {
        data: claimed,
        error: claimError,
      } = await admin
        .from('email_deliveries')
        .update({
          status: 'sending',
          attempts:
            Number(
              delivery.attempts || 0,
            ) + 1,
          last_attempt_at:
            new Date().toISOString(),
        })
        .eq(
          'id',
          delivery.id,
        )
        .eq(
          'status',
          'pending',
        )
        .select('id')
        .maybeSingle();

      if (
        claimError ||
        !claimed
      ) {
        console.warn(
          '[email] Livraison ignorée:',
          delivery.id,
          claimError?.message,
        );

        skipped++;

        continue;
      }

      try {
        /**
         * Récupération parallèle :
         *
         * - notification
         * - utilisateur destinataire
         */
        const [
          {
            data: notification,
            error: notificationError,
          },
          {
            data: authUser,
            error: authError,
          },
        ] = await Promise.all([
          admin
            .from('notifications')
            .select(
              'id,title,message,type,data',
            )
            .eq(
              'id',
              delivery.notification_id,
            )
            .single(),

          admin.auth.admin.getUserById(
            delivery.user_id,
          ),
        ]);

        if (notificationError) {
          throw new Error(
            `NOTIFICATION_LOAD_FAILED: ${notificationError.message}`,
          );
        }

        if (authError) {
          throw new Error(
            `USER_LOAD_FAILED: ${authError.message}`,
          );
        }

        /**
         * Email du destinataire.
         */
        const to =
          authUser.user?.email;

        if (!to) {
          throw new Error(
            'RECIPIENT_EMAIL_NOT_FOUND',
          );
        }

        console.log(
          '[email] Envoi vers:',
          to,
          'notification:',
          delivery.notification_id,
        );

        /**
         * Envoi via Resend.
         */
        const response =
          await fetch(
            'https://api.resend.com/emails',
            {
              method: 'POST',

              headers: {
                Authorization:
                  `Bearer ${resendKey}`,

                'Content-Type':
                  'application/json',
              },

              body: JSON.stringify({
                from,

                to: [to],

                subject:
                  notification.title ||
                  'Notification TCC-UAM',

                html: emailHtml(
                  notification.title ||
                    'Notification TCC-UAM',

                  notification.message ||
                    '',

                  publicSite,
                ),
              }),
            },
          );

        /**
         * On lit la réponse une seule fois.
         */
        const responseText =
          await response.text();

        if (!response.ok) {
          console.error(
            '[email] Resend erreur:',
            response.status,
            responseText,
          );

          throw new Error(
            `RESEND_${response.status}: ${responseText}`,
          );
        }

        /**
         * Lecture de l'identifiant Resend.
         */
        let provider: {
          id?: string;
        } = {};

        try {
          provider =
            JSON.parse(
              responseText,
            );
        } catch {
          console.warn(
            '[email] Réponse Resend non JSON.',
          );
        }

        /**
         * Passage de sending -> sent.
         */
        const {
          error: sentUpdateError,
        } = await admin
          .from('email_deliveries')
          .update({
            status: 'sent',

            sent_at:
              new Date().toISOString(),

            provider_message_id:
              provider?.id ?? null,

            error_message:
              null,
          })
          .eq(
            'id',
            delivery.id,
          );

        if (sentUpdateError) {
          throw new Error(
            `DELIVERY_UPDATE_FAILED: ${sentUpdateError.message}`,
          );
        }

        sent++;

        console.log(
          '[email] Email envoyé:',
          delivery.id,
        );
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : String(error);

        console.error(
          '[email] Échec livraison:',
          delivery.id,
          message,
        );

        /**
         * Passage de sending -> failed.
         */
        const {
          error: failedUpdateError,
        } = await admin
          .from('email_deliveries')
          .update({
            status: 'failed',
            error_message: message,
          })
          .eq(
            'id',
            delivery.id,
          );

        if (failedUpdateError) {
          console.error(
            '[email] Impossible de marquer la livraison failed:',
            failedUpdateError.message,
          );
        }

        failed++;
      }
    }

    /**
     * Résumé final.
     */
    console.log(
      `[email] Terminé: processed=${(deliveries || []).length}, sent=${sent}, failed=${failed}, skipped=${skipped}`,
    );

    return json({
      ok: true,

      processed:
        (deliveries || []).length,

      sent,

      failed,

      skipped,
    });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : String(error);

    console.error(
      '[email] Erreur fatale:',
      message,
    );

    return json(
      {
        ok: false,
        error: message,
      },
      500,
    );
  }
});