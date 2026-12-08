-- ============================================================
-- TCC-UAM - Hiérarchie RBAC officielle
-- Super Admin > Admin > Lead > Core Team > Commission >
-- Bénévole > Membre
-- ============================================================

-- Niveaux hiérarchiques : le niveau le plus élevé est le plus grand.
UPDATE public.roles SET level = 100 WHERE name = 'super_admin';
UPDATE public.roles SET level = 90  WHERE name = 'admin';
UPDATE public.roles SET level = 80  WHERE name = 'lead';
UPDATE public.roles SET level = 70  WHERE name = 'core_team';
UPDATE public.roles SET level = 60  WHERE name = 'commission';
UPDATE public.roles SET level = 50  WHERE name = 'volunteer';
UPDATE public.roles SET level = 10  WHERE name = 'member';

-- Rôles opérationnels : ils restent sous la hiérarchie de gouvernance.
UPDATE public.roles SET level = 60 WHERE name = 'event_manager';
UPDATE public.roles SET level = 60 WHERE name = 'trainer';
UPDATE public.roles SET level = 60 WHERE name = 'scanner';

-- Retourne le niveau maximal d'un utilisateur.
CREATE OR REPLACE FUNCTION public.max_role_level(p_user_id uuid)
RETURNS integer
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(MAX(r.level), 0)
  FROM public.user_roles ur
  JOIN public.roles r ON r.id = ur.role_id
  WHERE ur.user_id = p_user_id;
$$;

-- Vérifie qu'un utilisateur possède au moins le niveau demandé.
CREATE OR REPLACE FUNCTION public.has_role_level(p_user_id uuid, p_min_level integer)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.max_role_level(p_user_id) >= p_min_level;
$$;

-- Vérifie le rôle système exact.
CREATE OR REPLACE FUNCTION public.has_system_role(p_user_id uuid, p_role_name text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles ur
    JOIN public.roles r ON r.id = ur.role_id
    WHERE ur.user_id = p_user_id
      AND r.name = p_role_name
  );
$$;

-- Le Super Admin possède automatiquement le niveau maximal.
CREATE OR REPLACE FUNCTION public.is_super_admin(p_user_id uuid DEFAULT auth.uid())
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.has_system_role(p_user_id, 'super_admin');
$$;

-- Hiérarchie de gouvernance.
CREATE OR REPLACE FUNCTION public.is_governance_staff(p_user_id uuid DEFAULT auth.uid())
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.max_role_level(p_user_id) >= 70;
$$;

-- L'ancien is_staff reste compatible, mais suit maintenant la hiérarchie.
CREATE OR REPLACE FUNCTION public.is_staff()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.max_role_level(auth.uid()) >= 80;
$$;

-- Une personne ne peut gérer/attribuer un rôle supérieur à son propre niveau.
CREATE OR REPLACE FUNCTION public.can_manage_role(p_target_role_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    public.is_super_admin(auth.uid())
    OR (
      public.max_role_level(auth.uid()) > COALESCE(
        (SELECT level FROM public.roles WHERE id = p_target_role_id), 100000
      )
    );
$$;

-- Règle : une Core Team doit avoir au maximum un Lead actif.
-- CREATE UNIQUE INDEX IF NOT EXISTS core_team_one_active_lead
-- ON public.core_team_members (core_team_id)
-- WHERE role = 'lead' AND end_date IS NULL;

-- Une seule Core Team active par année académique.
-- CREATE UNIQUE INDEX IF NOT EXISTS core_team_one_active_per_year
-- ON public.core_teams (academic_year_id)
-- WHERE status = 'active';

-- Le rôle Lead est réservé à la fonction de Lead.
-- COMMENT ON COLUMN public.core_team_members.role IS
-- 'Fonction dans la Core Team. Le rôle système est stocké séparément dans user_roles. La fonction role=lead identifie le Lead de la Core Team.';
