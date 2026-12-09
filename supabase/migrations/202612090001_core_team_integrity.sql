-- ============================================================
-- TCC-UAM - Integrity rules for academic years and Core Teams
-- ============================================================

-- One and only one current academic year at a time.
CREATE UNIQUE INDEX IF NOT EXISTS academic_years_one_current_idx
ON public.academic_years (is_current)
WHERE is_current = true;
-- One Core Team per academic year.
CREATE UNIQUE INDEX IF NOT EXISTS core_teams_one_team_per_year_idx
ON public.core_teams (academic_year_id)
WHERE academic_year_id IS NOT NULL;
-- One active Lead per Core Team.
CREATE UNIQUE INDEX IF NOT EXISTS core_team_members_one_active_lead_idx
ON public.core_team_members (core_team_id)
WHERE is_active = true
  AND lower(trim(position)) = 'lead';
COMMENT ON INDEX public.academic_years_one_current_idx IS
'Guarantees that only one academic year can be marked current.';
COMMENT ON INDEX public.core_teams_one_team_per_year_idx IS
'Guarantees one Core Team per academic year. Historical teams remain preserved by academic year.';
COMMENT ON INDEX public.core_team_members_one_active_lead_idx IS
'Guarantees at most one active Lead in each Core Team.';
