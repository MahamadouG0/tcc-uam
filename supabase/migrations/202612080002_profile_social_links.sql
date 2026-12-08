-- ============================================================
-- TCC-UAM - Liens des profils
-- GitHub, Portfolio, LinkedIn, Facebook, Website
-- ============================================================

-- Un seul lien par plateforme pour chaque profil.
CREATE UNIQUE INDEX IF NOT EXISTS social_links_profile_platform_unique
ON public.social_links (profile_id, platform);

CREATE INDEX IF NOT EXISTS social_links_profile_id_idx
ON public.social_links (profile_id);

-- Les liens d'un profil public doivent être consultables
-- sans connexion, puisque les profils publics de TCC-UAM
-- sont accessibles sans compte.
ALTER TABLE public.social_links ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "social_links_public_read" ON public.social_links;

CREATE POLICY "social_links_public_read"
ON public.social_links
FOR SELECT
TO anon, authenticated
USING (true);

-- Un membre connecté peut créer/modifier/supprimer uniquement
-- ses propres liens.
DROP POLICY IF EXISTS "social_links_insert_own" ON public.social_links;

CREATE POLICY "social_links_insert_own"
ON public.social_links
FOR INSERT
TO authenticated
WITH CHECK (profile_id = auth.uid());

DROP POLICY IF EXISTS "social_links_update_own" ON public.social_links;

CREATE POLICY "social_links_update_own"
ON public.social_links
FOR UPDATE
TO authenticated
USING (profile_id = auth.uid())
WITH CHECK (profile_id = auth.uid());

DROP POLICY IF EXISTS "social_links_delete_own" ON public.social_links;

CREATE POLICY "social_links_delete_own"
ON public.social_links
FOR DELETE
TO authenticated
USING (profile_id = auth.uid());

-- Plateformes utilisées par le profil TCC-UAM.
-- On ne bloque pas les autres plateformes déjà présentes afin
-- de préserver l'historique et la compatibilité.
COMMENT ON COLUMN public.social_links.platform IS
'Plateforme du lien : github, portfolio, linkedin, facebook, website ou autre plateforme autorisée.';
