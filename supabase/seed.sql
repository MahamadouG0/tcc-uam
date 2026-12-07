-- ============================================================
-- TCC-UAM - Donnees de demonstration 2026-2027
-- ============================================================

-- Annee academique
insert into public.academic_years (name, is_current)
values ('2026-2027', true)
on conflict (name) do update
set is_current = true;

-- ============================================================
-- EVENEMENTS
-- ============================================================

insert into public.events
(title, slug, description, start_at, end_at, location, registration_required, status, academic_year_id)
select
    'Lancement officiel de TCC-UAM',
    'lancement-officiel-tcc-uam',
    'Presentation officielle de la plateforme et lancement de la communaute Tech Campus Club.',
    now() + interval '7 days',
    now() + interval '7 days 3 hours',
    'Universite Abdou Moumouni - Niamey',
    true,
    'published',
    id
from public.academic_years
where name = '2026-2027'
on conflict (slug) do update
set
    title = excluded.title,
    description = excluded.description,
    start_at = excluded.start_at,
    end_at = excluded.end_at,
    location = excluded.location,
    registration_required = excluded.registration_required,
    status = excluded.status;

insert into public.events
(title, slug, description, start_at, end_at, location, registration_required, status, academic_year_id)
select
    'Atelier Git et GitHub',
    'atelier-git-github',
    'Atelier pratique pour apprendre Git, GitHub, les branches, les commits et le travail collaboratif.',
    now() + interval '14 days',
    now() + interval '14 days 3 hours',
    'Universite Abdou Moumouni - Niamey',
    true,
    'published',
    id
from public.academic_years
where name = '2026-2027'
on conflict (slug) do update
set
    title = excluded.title,
    description = excluded.description,
    start_at = excluded.start_at,
    end_at = excluded.end_at,
    location = excluded.location,
    registration_required = excluded.registration_required,
    status = excluded.status;

insert into public.events
(title, slug, description, start_at, end_at, location, registration_required, status, academic_year_id)
select
    'Decouverte de l Intelligence Artificielle',
    'decouverte-intelligence-artificielle',
    'Introduction aux concepts de base de l intelligence artificielle et presentation de cas d usage.',
    now() + interval '21 days',
    now() + interval '21 days 3 hours',
    'Universite Abdou Moumouni - Niamey',
    true,
    'published',
    id
from public.academic_years
where name = '2026-2027'
on conflict (slug) do update
set
    title = excluded.title,
    description = excluded.description,
    start_at = excluded.start_at,
    end_at = excluded.end_at,
    location = excluded.location,
    registration_required = excluded.registration_required,
    status = excluded.status;

insert into public.events
(title, slug, description, start_at, end_at, location, registration_required, status, academic_year_id)
select
    'Hackathon TCC-UAM',
    'hackathon-tcc-uam',
    'Hackathon communautaire autour de la creation de solutions numeriques innovantes.',
    now() + interval '35 days',
    now() + interval '36 days',
    'Universite Abdou Moumouni - Niamey',
    true,
    'published',
    id
from public.academic_years
where name = '2026-2027'
on conflict (slug) do update
set
    title = excluded.title,
    description = excluded.description,
    start_at = excluded.start_at,
    end_at = excluded.end_at,
    location = excluded.location,
    registration_required = excluded.registration_required,
    status = excluded.status;

insert into public.events
(title, slug, description, start_at, end_at, location, registration_required, status, academic_year_id)
select
    'Journee communautaire TCC-UAM',
    'journee-communautaire-tcc-uam',
    'Journee de rencontres, networking, partage d experiences et contributions communautaires.',
    now() + interval '45 days',
    now() + interval '45 days 5 hours',
    'Universite Abdou Moumouni - Niamey',
    true,
    'published',
    id
from public.academic_years
where name = '2026-2027'
on conflict (slug) do update
set
    title = excluded.title,
    description = excluded.description,
    start_at = excluded.start_at,
    end_at = excluded.end_at,
    location = excluded.location,
    registration_required = excluded.registration_required,
    status = excluded.status;

-- ============================================================
-- ACTIVITES
-- ============================================================

insert into public.activities
(title, slug, description, status, published_at)
values
(
    'Presentation de TCC-UAM',
    'presentation-tcc-uam',
    'Presentation de la vision, de la mission et des activites du Tech Campus Club.',
    'published',
    now()
),
(
    'Session Networking etudiant',
    'session-networking-etudiant',
    'Rencontre entre etudiants passionnes par la technologie, le numerique et l innovation.',
    'published',
    now()
),
(
    'Decouverte des metiers du numerique',
    'decouverte-metiers-numerique',
    'Session de decouverte des principaux metiers et opportunites dans le secteur numerique.',
    'published',
    now()
),
(
    'Rencontre de la Core Team',
    'rencontre-core-team',
    'Session interne consacree a la coordination et a la planification des activites TCC-UAM.',
    'published',
    now()
),
(
    'Journee contribution communautaire',
    'journee-contribution-communautaire',
    'Activite consacree aux contributions des membres et au developpement de la communaute.',
    'published',
    now()
)
on conflict (slug) do update
set
    title = excluded.title,
    description = excluded.description,
    status = excluded.status,
    published_at = excluded.published_at;

-- ============================================================
-- FORMATIONS
-- ============================================================

insert into public.trainings
(title, slug, description, status)
values
(
    'Git et GitHub',
    'git-github',
    'Formation pratique sur Git, GitHub, les branches, les commits et le travail collaboratif.',
    'published'
),
(
    'Developpement Web',
    'developpement-web',
    'Formation pratique sur les fondamentaux du developpement web moderne.',
    'published'
),
(
    'Intelligence Artificielle',
    'intelligence-artificielle',
    'Introduction aux concepts, outils et applications de l intelligence artificielle.',
    'published'
),
(
    'Cybersecurite',
    'cybersecurite',
    'Sensibilisation et introduction aux fondamentaux de la cybersecurite.',
    'published'
),
(
    'Cloud et DevOps',
    'cloud-devops',
    'Introduction au cloud, au deploiement continu et aux pratiques DevOps.',
    'published'
)
on conflict (slug) do update
set
    title = excluded.title,
    description = excluded.description,
    status = excluded.status;

-- ============================================================
-- VERIFICATION
-- ============================================================

select title, slug, status
from public.events
order by created_at desc;

select title, slug, status
from public.activities
order by created_at desc;

select title, slug, status
from public.trainings
order by created_at desc;