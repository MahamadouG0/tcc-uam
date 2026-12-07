-- Seed minimal de développement. Les comptes Auth doivent être créés via Supabase Auth.
insert into public.events(title,slug,description,start_at,location,registration_required,status,academic_year_id)
select 'Bienvenue à TCC-UAM','bienvenue-tcc-uam','Événement de démonstration. Remplacez ces données par les événements réels.',now()+interval '14 days','Université Abdou Moumouni',true,'published',id from public.academic_years where name='2026-2027' on conflict(slug) do nothing;
insert into public.activities(title,slug,description,status,published_at) values('Lancement de la plateforme','lancement-plateforme','Activité de démonstration TCC-UAM.','published',now()) on conflict(slug) do nothing;
insert into public.trainings(title,slug,description,status) values('Formation de démonstration','formation-demo','Formation de démonstration à remplacer par une formation réelle.','published') on conflict(slug) do nothing;
