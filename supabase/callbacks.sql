-- Apply after orders.sql. Store files separately so the order list stays small.
begin;
create table if not exists churul_private.callback_uploads(
 id uuid primary key, created_at timestamptz not null default now(), details jsonb not null
);
create table if not exists churul_private.callback_files(
 request_id uuid references churul_private.callback_uploads(id) on delete cascade,
 slot int check(slot between 0 and 5), content bytea not null,
 primary key(request_id,slot)
);
alter table churul_private.callback_files enable row level security;
alter table churul_private.callback_uploads enable row level security;
revoke all on churul_private.callback_files,churul_private.callback_uploads from public,anon,authenticated;

create or replace function public.churul_callback(rid uuid, info jsonb, position_index int, payload text)
returns text language plpgsql security definer set search_path='' as $$
declare prev jsonb; raw bytea; f jsonb; mime text;
begin
 if not public.churul_ready() then raise exception 'unavailable'; end if;
 if rid is null or info is null or jsonb_typeof(info)<>'object' or octet_length(info::text)>7000
 or not info ?& array['phone','email','files','notes','lang','design','consent']
 or info-array['phone','email','files','notes','lang','design','consent']<>'{}'::jsonb
 or exists(select from jsonb_each(info-'files') where jsonb_typeof(value)<>'string')
 or info->>'phone' !~ '^[+][1-9][0-9]{7,14}$'
 or length(info->>'email')>254 or info->>'email' !~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$'
 or length(info->>'notes')>500 or info->>'design' not in ('Ivory Heirloom','Nikah Drive','Palace by the Lake')
 or info->>'lang' not in ('English','Malayalam','Both') or info->>'consent'<>'callback-v1'
 or jsonb_typeof(info->'files')<>'array' or jsonb_array_length(info->'files') not between 1 and 6
 or position_index is null or position_index not between 0 and jsonb_array_length(info->'files')-1
 or payload is null or length(payload)>13981016 then raise exception 'invalid'; end if;
 for f in select value from jsonb_array_elements(info->'files') loop
   if jsonb_typeof(f)<>'object' or not f ?& array['mime','size'] or f-array['mime','size']<>'{}'::jsonb
   or jsonb_typeof(f->'size')<>'number' or (f->>'size')::int not between 1 and 10485760
   or coalesce(f->>'mime','') not in ('application/pdf','image/jpeg','image/png','image/webp') then raise exception 'invalid'; end if;
 end loop;
 perform pg_advisory_xact_lock(hashtext(info->>'phone'));
 select details into prev from churul_private.callback_uploads where id=rid;
 if found then
   if prev<>info then raise exception 'conflict'; end if;
   if exists(select from churul_private.orders where id=rid) then return 'saved'; end if;
 else
   perform pg_advisory_xact_lock(73812,1);
   if (select count(*) from churul_private.callback_uploads where created_at>now()-interval '1 hour')>=40 then raise exception 'limit'; end if;
   delete from churul_private.callback_uploads u where created_at<now()-interval '24 hours'
     and not exists(select from churul_private.orders o where o.id=u.id);
   if (select count(*) from churul_private.callback_uploads where created_at>now()-interval '1 hour' and details->>'phone'=info->>'phone')>=5 then raise exception 'limit'; end if;
   insert into churul_private.callback_uploads(id,details) values(rid,info);
 end if;
 raw:=decode(payload,'base64');
 f:=info->'files'->position_index;
 mime:=f->>'mime';
 if length(raw)<>(f->>'size')::int or not (case mime
 when 'application/pdf' then substring(raw,1,5)=decode('255044462d','hex')
 when 'image/jpeg' then substring(raw,1,3)=decode('ffd8ff','hex')
 when 'image/png' then substring(raw,1,8)=decode('89504e470d0a1a0a','hex')
 else substring(raw,1,4)=decode('52494646','hex') and substring(raw,9,4)=decode('57454250','hex') end)
 then raise exception 'invalid'; end if;
 insert into churul_private.callback_files values(rid,position_index,raw) on conflict do nothing;
 if not exists(select from churul_private.callback_files where request_id=rid and slot=position_index and content=raw) then raise exception 'conflict'; end if;
 if (select count(*) from churul_private.callback_files where request_id=rid)=jsonb_array_length(info->'files') then
   insert into churul_private.orders(id,details) values(rid,info||'{"kind":"callback","a":"Callback request","b":"","date":"","venue":""}'::jsonb);
   return 'saved';
 end if;
 return 'pending';
end $$;

create or replace function public.churul_attachment(rid uuid, position_index int)
returns text language plpgsql stable security definer set search_path='' as $$
begin
 if not exists(select from churul_private.owner where user_id=auth.uid()) then raise exception 'denied'; end if;
 return (select encode(content,'base64') from churul_private.callback_files where request_id=rid and slot=position_index);
end $$;
revoke all on function public.churul_attachment(uuid,int),public.churul_callback(uuid,jsonb,int,text) from public,anon,authenticated;
grant execute on function public.churul_attachment(uuid,int) to authenticated;
grant execute on function public.churul_callback(uuid,jsonb,int,text) to anon;
create or replace function public.churul_callback_ready() returns boolean
language sql stable security definer set search_path='' as $$ select public.churul_ready() $$;
revoke all on function public.churul_callback_ready() from public,anon,authenticated;
grant execute on function public.churul_callback_ready() to anon;
commit;
