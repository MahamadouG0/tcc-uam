-- TCC-UAM - RBAC hiérarchique + super_admin omnipotent
-- 2026-12-08

ALTER TABLE public.roles
  ADD COLUMN IF NOT EXISTS description text,
  ADD COLUMN IF NOT EXISTS level integer NOT NULL DEFAULT 50,
  ADD COLUMN IF NOT EXISTS parent_role_id uuid REFERENCES public.roles(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS is_system boolean NOT NULL DEFAULT false;

UPDATE public.roles SET level = CASE name
  WHEN 'super_admin' THEN 100
  WHEN 'admin' THEN 90
  WHEN 'lead' THEN 80
  WHEN 'event_manager' THEN 70
  WHEN 'trainer' THEN 60
  WHEN 'scanner' THEN 55
  WHEN 'core_team' THEN 50
  WHEN 'commission' THEN 40
  WHEN 'volunteer' THEN 30
  WHEN 'member' THEN 10
  ELSE level END;

UPDATE public.roles SET is_system = true WHERE name IN ('super_admin','admin','lead','core_team','commission','volunteer','member','scanner','trainer','event_manager');

UPDATE public.roles SET description = CASE name
  WHEN 'super_admin' THEN 'Accès total : tous les rôles et toutes les permissions.'
  WHEN 'admin' THEN 'Administration générale de la plateforme.'
  WHEN 'lead' THEN 'Pilotage du Tech Campus Club et de la Core Team.'
  WHEN 'event_manager' THEN 'Gestion des événements, inscriptions et participants.'
  WHEN 'trainer' THEN 'Gestion et animation des formations.'
  WHEN 'scanner' THEN 'Contrôle des présences par QR/public ID.'
  WHEN 'core_team' THEN 'Fonction de membre de la Core Team.'
  WHEN 'commission' THEN 'Membre d’une sous-commission.'
  WHEN 'volunteer' THEN 'Bénévole de la communauté.'
  WHEN 'member' THEN 'Membre de la communauté.'
  ELSE description END;

CREATE TABLE IF NOT EXISTS public.permissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  module text NOT NULL,
  description text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.role_permissions (
  role_id uuid NOT NULL REFERENCES public.roles(id) ON DELETE CASCADE,
  permission_id uuid NOT NULL REFERENCES public.permissions(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (role_id, permission_id)
);

INSERT INTO public.permissions(name,module,description) VALUES
('admin.view','administration','Accéder à l’administration'),
('members.manage','membres','Consulter et gérer les membres'),
('roles.manage','membres','Gérer les rôles et permissions'),
('events.manage','evenements','Créer et gérer les événements'),
('participants.manage','participations','Gérer les inscriptions et participants'),
('attendance.manage','presence','Contrôler les présences'),
('activities.manage','activites','Publier et gérer les activités'),
('trainings.manage','formations','Publier et gérer les formations'),
('certificates.manage','certificats','Gérer et révoquer les certificats'),
('badges.manage','badges','Gérer les badges'),
('core_team.manage','core_team','Gérer les Core Teams et mandats'),
('commissions.manage','commissions','Gérer les sous-commissions'),
('volunteers.manage','benevoles','Gérer les bénévoles'),
('notifications.manage','notifications','Envoyer des notifications'),
('archives.manage','archives','Gérer et consulter les archives'),
('audit.view','audit','Consulter le journal d’administration')
ON CONFLICT (name) DO NOTHING;

-- Super Admin = toutes les permissions.
INSERT INTO public.role_permissions(role_id,permission_id)
SELECT r.id,p.id FROM public.roles r CROSS JOIN public.permissions p
WHERE r.name='super_admin'
ON CONFLICT DO NOTHING;

-- Droits par défaut des rôles spécialisés.
INSERT INTO public.role_permissions(role_id,permission_id)
SELECT r.id,p.id FROM public.roles r JOIN public.permissions p ON p.name = ANY(ARRAY[
  CASE WHEN r.name IN ('admin','lead') THEN 'admin.view' END,
  CASE WHEN r.name IN ('admin','lead') THEN 'members.manage' END,
  CASE WHEN r.name IN ('admin','lead') THEN 'events.manage' END,
  CASE WHEN r.name IN ('admin','lead','event_manager') THEN 'participants.manage' END,
  CASE WHEN r.name IN ('admin','lead','scanner') THEN 'attendance.manage' END,
  CASE WHEN r.name IN ('admin','lead') THEN 'activities.manage' END,
  CASE WHEN r.name IN ('admin','lead','trainer') THEN 'trainings.manage' END,
  CASE WHEN r.name IN ('admin','lead') THEN 'certificates.manage' END,
  CASE WHEN r.name IN ('admin','lead') THEN 'badges.manage' END,
  CASE WHEN r.name IN ('admin','lead') THEN 'core_team.manage' END,
  CASE WHEN r.name IN ('admin','lead') THEN 'commissions.manage' END,
  CASE WHEN r.name IN ('admin','lead') THEN 'volunteers.manage' END,
  CASE WHEN r.name IN ('admin','lead') THEN 'notifications.manage' END,
  CASE WHEN r.name IN ('admin','lead') THEN 'archives.manage' END,
  CASE WHEN r.name IN ('admin','lead') THEN 'audit.view' END,
  CASE WHEN r.name='trainer' THEN 'trainings.manage' END,
  CASE WHEN r.name='scanner' THEN 'attendance.manage' END,
  CASE WHEN r.name='event_manager' THEN 'events.manage' END
])
WHERE r.name <> 'super_admin' AND p.name IS NOT NULL
ON CONFLICT DO NOTHING;

CREATE OR REPLACE FUNCTION public.grant_all_roles_to_super_admin()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE super_role_id uuid;
BEGIN
  SELECT id INTO super_role_id FROM public.roles WHERE name='super_admin' LIMIT 1;
  IF NEW.role_id = super_role_id THEN
    INSERT INTO public.user_roles(user_id, role_id)
    SELECT NEW.user_id, r.id FROM public.roles r
    ON CONFLICT (user_id, role_id) DO NOTHING;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_super_admin_all_roles ON public.user_roles;
CREATE TRIGGER trg_super_admin_all_roles
AFTER INSERT ON public.user_roles
FOR EACH ROW EXECUTE FUNCTION public.grant_all_roles_to_super_admin();

-- Répare les comptes déjà Super Admin.
INSERT INTO public.user_roles(user_id,role_id)
SELECT ur.user_id,r.id
FROM public.user_roles ur
JOIN public.roles sr ON sr.id=ur.role_id AND sr.name='super_admin'
CROSS JOIN public.roles r
ON CONFLICT (user_id,role_id) DO NOTHING;

-- Sécurité RLS : les rôles/permissions sont consultables par les utilisateurs authentifiés,
-- mais leur modification reste réservée aux fonctions d'administration existantes.
ALTER TABLE public.permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.role_permissions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS permissions_select_authenticated ON public.permissions;
CREATE POLICY permissions_select_authenticated ON public.permissions FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS role_permissions_select_authenticated ON public.role_permissions;
CREATE POLICY role_permissions_select_authenticated ON public.role_permissions FOR SELECT TO authenticated USING (true);
