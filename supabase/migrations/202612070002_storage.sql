insert into storage.buckets(id,name,public) values('avatars','avatars',true),('event-images','event-images',true),('activity-images','activity-images',true),('documents','documents',false),('certificates','certificates',false),('badges','badges',true) on conflict(id) do nothing;
create policy avatar_public_read on storage.objects for select using(bucket_id='avatars');
create policy avatar_owner_upload on storage.objects for insert to authenticated with check(bucket_id='avatars' and (storage.foldername(name))[1]=auth.uid()::text);
create policy avatar_owner_update on storage.objects for update to authenticated using(bucket_id='avatars' and (storage.foldername(name))[1]=auth.uid()::text) with check(bucket_id='avatars' and (storage.foldername(name))[1]=auth.uid()::text);
create policy event_images_public_read on storage.objects for select using(bucket_id='event-images');
create policy activity_images_public_read on storage.objects for select using(bucket_id='activity-images');
create policy badges_public_read on storage.objects for select using(bucket_id='badges');
create policy private_documents_owner_read on storage.objects for select to authenticated using(bucket_id='documents' and ((storage.foldername(name))[1]=auth.uid()::text or public.is_staff()));
create policy private_certificates_owner_read on storage.objects for select to authenticated using(bucket_id='certificates' and ((storage.foldername(name))[1]=auth.uid()::text or public.is_staff()));
