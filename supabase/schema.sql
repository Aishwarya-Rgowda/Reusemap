-- ReUseMap database setup. Run this entire file in Supabase SQL Editor.
create table if not exists public.items (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null references auth.users(id) on delete cascade,
 title text not null check (char_length(title) between 3 and 80),
 category text not null,
 condition text not null check (condition in ('Like new','Good','Used')),
 description text not null check (char_length(description) between 5 and 500),
 area text not null,
 city text not null default 'Bengaluru',
 image_url text,
 image_path text,
 status text not null default 'available' check (status in ('available','collected','hidden')),
 created_at timestamptz not null default now()
);
create table if not exists public.requests (
 id uuid primary key default gen_random_uuid(),
 item_id uuid not null references public.items(id) on delete cascade,
 requester_id uuid not null references auth.users(id) on delete cascade,
 message text not null check (char_length(message) between 5 and 400),
 status text not null default 'pending' check (status in ('pending','accepted','declined')),
 created_at timestamptz not null default now(),
 unique(item_id, requester_id)
);
alter table public.items enable row level security;
alter table public.requests enable row level security;
drop policy if exists "Anyone can view available items" on public.items;
create policy "Anyone can view available items" on public.items for select using (status='available' or auth.uid()=owner_id);
drop policy if exists "Signed-in users can create own items" on public.items;
create policy "Signed-in users can create own items" on public.items for insert to authenticated with check (auth.uid()=owner_id);
drop policy if exists "Owners can update own items" on public.items;
create policy "Owners can update own items" on public.items for update to authenticated using (auth.uid()=owner_id) with check (auth.uid()=owner_id);
drop policy if exists "Owners can delete own items" on public.items;
create policy "Owners can delete own items" on public.items for delete to authenticated using (auth.uid()=owner_id);
drop policy if exists "Requesters can create requests" on public.requests;
create policy "Requesters can create requests" on public.requests for insert to authenticated with check (auth.uid()=requester_id and exists(select 1 from public.items i where i.id=item_id and i.status='available' and i.owner_id<>auth.uid()));
drop policy if exists "Requesters and item owners can read requests" on public.requests;
create policy "Requesters and item owners can read requests" on public.requests for select to authenticated using (auth.uid()=requester_id or exists(select 1 from public.items i where i.id=item_id and i.owner_id=auth.uid()));
drop policy if exists "Item owners can update request status" on public.requests;
create policy "Item owners can update request status" on public.requests for update to authenticated using (exists(select 1 from public.items i where i.id=item_id and i.owner_id=auth.uid())) with check (exists(select 1 from public.items i where i.id=item_id and i.owner_id=auth.uid()));
insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('item-images','item-images',true,3145728,array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public=true,file_size_limit=3145728,allowed_mime_types=array['image/jpeg','image/png','image/webp'];
drop policy if exists "Public can view item images" on storage.objects;
create policy "Public can view item images" on storage.objects for select using (bucket_id='item-images');
drop policy if exists "Users upload images to own folder" on storage.objects;
create policy "Users upload images to own folder" on storage.objects for insert to authenticated with check (bucket_id='item-images' and (storage.foldername(name))[1]=auth.uid()::text);
drop policy if exists "Users delete own images" on storage.objects;
create policy "Users delete own images" on storage.objects for delete to authenticated using (bucket_id='item-images' and (storage.foldername(name))[1]=auth.uid()::text);