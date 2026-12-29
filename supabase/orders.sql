begin;
create schema if not exists churul_private;
revoke all on schema churul_private from public, anon, authenticated;
create table if not exists churul_private.owner (
 singleton boolean primary key default true check(singleton),
 user_id uuid unique not null references auth.users(id) on delete cascade
);
create table if not exists churul_private.orders (
 id uuid primary key,
 created_at timestamptz not null default now(),
 details jsonb not null,
 stage text not null default 'New' check(stage in ('New','Confirmed','Designing','Delivered','Cancelled')),
 payment text not null default 'Unpaid' check(payment in ('Unpaid','Advance','Paid','Refunded')),
 revision integer not null default 1
);
create index if not exists churul_order_time on churul_private.orders(created_at desc,id);
create index if not exists churul_phone_time on churul_private.orders((details->>'phone'),created_at);
alter table churul_private.owner enable row level security;
alter table churul_private.orders enable row level security;
revoke all on churul_private.orders,churul_private.owner from public,anon,authenticated;

create or replace function public.churul_ready() returns boolean
language sql stable security definer set search_path='' as $$
 select exists(select 1 from churul_private.owner o join auth.users u on u.id=o.user_id where u.email_confirmed_at is not null)
$$;
create or replace function public.churul_submit(request_id uuid, data jsonb)
returns uuid language plpgsql security definer set search_path='' as $$
declare previous jsonb;
begin
 if not public.churul_ready() then raise exception 'unavailable'; end if;
 if request_id is null or data is null or jsonb_typeof(data)<>'object' or octet_length(data::text)>9000
 or not data ?& array['a','b','date','phone','email','venue','design','lang','notes','consent']
 or data - array['a','b','date','phone','email','venue','design','lang','notes','consent'] <> '{}'::jsonb
 or exists(select from jsonb_each(data) where jsonb_typeof(value)<>'string')
 or data->>'consent'<>'v1'
 or length(trim(data->>'a')) not between 1 and 70 or length(trim(data->>'b')) not between 1 and 70
 or length(trim(data->>'venue')) not between 1 and 180
 or length(data->>'notes')>1000 or length(data->>'email')>254
 or (data->>'email'<>'' and data->>'email' !~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$')
 or data->>'phone' !~ '^[+][1-9][0-9]{7,14}$'
 or data->>'design' not in ('Ivory Heirloom','Nikah Drive','Palace by the Lake','Garden Drive','Undecided')
 or data->>'lang' not in ('English','Malayalam','Both')
 or data->>'date' !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'
 then raise exception 'invalid'; end if;
 perform pg_advisory_xact_lock(hashtext(data->>'phone'));
 select details into previous from churul_private.orders where id=request_id;
 if found then
   if previous=data then return request_id; end if;
   raise exception 'conflict';
 end if;
 if (data->>'date')::date < (now() at time zone 'Asia/Kolkata')::date then raise exception 'date'; end if;
 if (select count(*) from churul_private.orders where details->>'phone'=data->>'phone' and created_at > now()-interval '1 hour')>=5 then raise exception 'limit'; end if;
 insert into churul_private.orders(id,details) values(request_id,data);
 return request_id;
end $$;

create or replace function public.churul_list(page_index int default 0)
returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 if not exists(select from churul_private.owner where user_id=auth.uid()) then raise exception 'denied' using errcode='42501'; end if;
 return (select coalesce(jsonb_agg(t order by t.created_at desc,t.id),'[]'::jsonb) from (select * from churul_private.orders order by created_at desc,id limit 100 offset greatest(page_index,0)*100) t);
end $$;
create or replace function public.churul_update(order_id uuid, expected_revision int, new_stage text, new_payment text)
returns int language plpgsql security definer set search_path='' as $$
declare rev int;
begin
 if not exists(select from churul_private.owner where user_id=auth.uid()) then raise exception 'denied' using errcode='42501'; end if;
 update churul_private.orders set stage=new_stage,payment=new_payment,revision=revision+1
 where id=order_id and revision=expected_revision returning revision into rev;
 return rev;
end $$;
revoke all on function public.churul_ready(),public.churul_submit(uuid,jsonb),public.churul_list(int),public.churul_update(uuid,int,text,text) from public,anon,authenticated;
grant execute on function public.churul_ready(),public.churul_submit(uuid,jsonb) to anon,authenticated;
grant execute on function public.churul_list(int),public.churul_update(uuid,int,text,text) to authenticated;
commit;
