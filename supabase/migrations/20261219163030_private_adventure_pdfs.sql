insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('adventure-pdfs', 'adventure-pdfs', false, 8388608, array['application/octet-stream']);

create policy "Read own adventure PDFs" on storage.objects for select to authenticated
using (bucket_id = 'adventure-pdfs' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "Upload own adventure PDFs" on storage.objects for insert to authenticated
with check (bucket_id = 'adventure-pdfs' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "Remove own adventure PDFs" on storage.objects for delete to authenticated
using (bucket_id = 'adventure-pdfs' and (storage.foldername(name))[1] = (select auth.uid())::text);
