-- ============================================================
-- TCC-UAM - Liens des profils
-- GitHub, Portfolio, LinkedIn, Facebook, Website
-- ============================================================

-- Un seul lien par plateforme pour chaque utilisateur.
CREATE UNIQUE INDEX IF NOT EXISTS social_links_user_platform_unique
ON public.social_links (user_id, platform);
CREATE INDEX IF NOT EXISTS social_links_user_id_idx
ON public.social_links (user_id);
-- Les liens des profils publics doivent être consultables
-- sans connexion.
ALTER TABLE public.social_links ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "social_links_public_read" ON public.social_links;
CREATE POLICY "social_links_public_read"
ON public.social_links
FOR SELECT
TO anon, authenticated
USING (true);
-- Un membre connecté peut créer uniquement ses propres liens.
DROP POLICY IF EXISTS "social_links_insert_own" ON public.social_links;
CREATE POLICY "social_links_insert_own"
ON public.social_links
FOR INSERT
TO authenticated
WITH CHECK (user_id = auth.uid());
-- Un membre connecté peut modifier uniquement ses propres liens.
DROP POLICY IF EXISTS "social_links_update_own" ON public.social_links;
CREATE POLICY "social_links_update_own"
ON public.social_links
FOR UPDATE
TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());
-- Un membre connecté peut supprimer uniquement ses propres liens.
DROP POLICY IF EXISTS "social_links_delete_own" ON public.social_links;
CREATE POLICY "social_links_delete_own"
ON public.social_links
FOR DELETE
TO authenticated
USING (user_id = auth.uid());
COMMENT ON COLUMN public.social_links.platform IS
'Plateforme du lien : github, portfolio, linkedin, facebook, website ou autre plateforme autorisée.';
