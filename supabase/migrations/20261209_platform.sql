-- Additive migration. Preserve site_counters and its accumulated totals.
-- Apply only after inspecting the current schema and migration history.
begin;
create schema if not exists platform_private;
revoke all on schema platform_private from public, anon, authenticated;
create table if not exists platform_private.settings (id boolean primary key default true check(id), salt text not null);
insert into platform_private.settings(id,salt) values(true,gen_random_uuid()::text) on conflict do nothing;
create table if not exists platform_private.rate_limits (bucket text primary key, requests integer not null, created_at timestamptz not null default now());
revoke all on all tables in schema platform_private from public, anon, authenticated;

create table if not exists public.platform_features(feature text primary key,enabled boolean not null default false);
insert into public.platform_features(feature) values ('teacher_cloud'),('feedback'),('daily_analytics') on conflict do nothing;
alter table public.platform_features enable row level security;
create policy platform_features_read on public.platform_features for select to anon,authenticated using(true);
grant select on public.platform_features to anon,authenticated;

create table if not exists public.platform_admins(user_id uuid primary key references auth.users(id) on delete cascade);
alter table public.platform_admins enable row level security;
create policy platform_admins_self on public.platform_admins for select to authenticated using(user_id=(select auth.uid()));
grant select on public.platform_admins to authenticated;
create or replace function public.is_platform_admin() returns boolean language sql stable security definer set search_path=pg_catalog,public as $$
 select exists(select 1 from public.platform_admins where user_id=auth.uid());
$$;
revoke all on function public.is_platform_admin() from public,anon;
grant execute on function public.is_platform_admin() to authenticated;

create table if not exists public.teacher_state(
 user_id uuid primary key references auth.users(id) on delete cascade,
 favorites jsonb not null default '[]'::jsonb check(jsonb_typeof(favorites)='array' and jsonb_array_length(favorites)<=500),
 collections jsonb not null default '[]'::jsonb check(jsonb_typeof(collections)='array' and jsonb_array_length(collections)<=30),
 lesson_plan jsonb not null default '[]'::jsonb check(jsonb_typeof(lesson_plan)='array' and jsonb_array_length(lesson_plan)<=100),
 history jsonb not null default '[]'::jsonb check(jsonb_typeof(history)='array' and jsonb_array_length(history)<=50),
 updated_at timestamptz not null default now(),
 check(octet_length(favorites::text)+octet_length(collections::text)+octet_length(lesson_plan::text)+octet_length(history::text)<200000)
);
alter table public.teacher_state enable row level security;
create policy teacher_state_owner on public.teacher_state for all to authenticated using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()));
grant select,insert,update,delete on public.teacher_state to authenticated;
revoke all on public.teacher_state from anon;

create table if not exists public.platform_materials(id text primary key,kind text not null);
alter table public.platform_materials enable row level security;
create policy platform_materials_read on public.platform_materials for select to anon,authenticated using(true);
grant select on public.platform_materials to anon,authenticated;
create table if not exists platform_private.counter_registry(counter_key text primary key,material_id text references public.platform_materials(id));
insert into platform_private.counter_registry(counter_key) values('site_visits') on conflict do nothing;

create table if not exists public.platform_daily_counts(
 day date not null,counter_key text not null,total bigint not null default 0 check(total>=0),primary key(day,counter_key)
);
alter table public.platform_daily_counts enable row level security;
create policy platform_daily_admin on public.platform_daily_counts for select to authenticated using((select public.is_platform_admin()));
grant select on public.platform_daily_counts to authenticated;
revoke all on public.platform_daily_counts from anon;

-- Atomic request limits, separate from authorization. No raw IP is retained.
-- These limits reduce simple abuse; they do not prove a request is human.
create or replace function platform_private.allow_request(p_action text,p_limit integer) returns boolean language plpgsql security definer set search_path=pg_catalog,platform_private as $$
declare h jsonb; ip text; secret text; k text; n integer;
begin
 h:=coalesce(nullif(current_setting('request.headers',true),''),'{}')::jsonb;
 ip:=coalesce(h->>'cf-connecting-ip',split_part(h->>'x-forwarded-for',',',1),'unknown');
 select salt into secret from platform_private.settings where id;
 k:=md5(ip||secret)||':'||p_action||':'||floor(extract(epoch from now())/60)::text;
 insert into platform_private.rate_limits(bucket,requests) values(k,1)
 on conflict(bucket) do update set requests=platform_private.rate_limits.requests+1 returning requests into n;
 delete from platform_private.rate_limits where created_at<now()-interval '2 days';
 return n<=p_limit;
end;$$;
revoke all on function platform_private.allow_request(text,integer) from public,anon,authenticated;

create or replace function public.increment_platform_counter(p_key text,p_source text default 'direct',p_session text default '') returns bigint language plpgsql security definer set search_path=pg_catalog,public,platform_private as $$
declare n bigint; d date;
begin
 if length(p_key)>270 or not exists(select 1 from platform_private.counter_registry where counter_key=p_key) then raise exception 'Unknown counter'; end if;
 if not platform_private.allow_request('counter',120) then select total into n from public.site_counters where counter_key=p_key; return coalesce(n,0);end if;
 -- Use the original function as owner: totals remain in the original table.
 n:=public.increment_counter(p_key);
 d:=(now() at time zone 'Europe/Moscow')::date;
 insert into public.platform_daily_counts(day,counter_key,total) values(d,p_key,1) on conflict(day,counter_key) do update set total=public.platform_daily_counts.total+1;
 if p_key='site_visits' then
  insert into public.platform_daily_counts(day,counter_key,total) values(d,'source:'||case when p_source in ('instagram','search','referral') then p_source else 'direct' end,1) on conflict(day,counter_key) do update set total=public.platform_daily_counts.total+1;
 end if;
 return n;
end;$$;
revoke all on function public.increment_platform_counter(text,text,text) from public;
grant execute on function public.increment_platform_counter(text,text,text) to anon,authenticated;

create or replace function public.record_platform_material_event(p_material text,p_event text) returns boolean language plpgsql security definer set search_path=pg_catalog,public,platform_private as $$
declare k text;d date;
begin
 if p_event not in ('open','complete') or not exists(select 1 from public.platform_materials where id=p_material) then raise exception 'Unknown event';end if;
 if not platform_private.allow_request('material',60) then return false;end if;
 k:=p_event||':'||p_material;d:=(now() at time zone 'Europe/Moscow')::date;
 insert into public.platform_daily_counts(day,counter_key,total) values(d,k,1) on conflict(day,counter_key) do update set total=public.platform_daily_counts.total+1;
 return true;
end;$$;
revoke all on function public.record_platform_material_event(text,text) from public;
grant execute on function public.record_platform_material_event(text,text) to anon,authenticated;

create table if not exists public.platform_feedback(
 id uuid primary key default gen_random_uuid(),kind text not null check(kind in ('review','topic','error','cooperation')),
 display_name text not null default '' check(length(display_name)<=80),body text not null check(length(body) between 10 and 3000),
 consent boolean not null default false,status text not null default 'pending' check(status in ('pending','published','archived')),
 created_at timestamptz not null default now(),check(status<>'published' or(kind='review' and consent))
);
alter table public.platform_feedback enable row level security;
create policy feedback_admin_read on public.platform_feedback for select to authenticated using((select public.is_platform_admin()));
create policy feedback_admin_update on public.platform_feedback for update to authenticated using((select public.is_platform_admin())) with check((select public.is_platform_admin()));
grant select,update on public.platform_feedback to authenticated;
revoke all on public.platform_feedback from anon;
create or replace view public.published_platform_reviews as select id,display_name,body,created_at from public.platform_feedback where kind='review' and consent and status='published';
grant select on public.published_platform_reviews to anon,authenticated;
create or replace function public.submit_platform_feedback(p_kind text,p_name text,p_body text,p_consent boolean default false) returns uuid language plpgsql security definer set search_path=pg_catalog,public,platform_private as $$
declare result uuid;
begin
 if p_kind not in ('review','topic','error','cooperation') or length(coalesce(p_name,''))>80 or length(trim(coalesce(p_body,''))) not between 10 and 3000 then raise exception 'Invalid message';end if;
 if not platform_private.allow_request('feedback',3) then raise exception 'Please try later';end if;
 insert into public.platform_feedback(kind,display_name,body,consent) values(p_kind,trim(coalesce(p_name,'')),trim(p_body),p_consent and p_kind='review') returning id into result;
 return result;
end;$$;
revoke all on function public.submit_platform_feedback(text,text,text,boolean) from public;
grant execute on function public.submit_platform_feedback(text,text,text,boolean) to anon,authenticated;
-- Registry seed generated from data/materials.json is appended before COMMIT.

-- BEGIN GENERATED REGISTRY
insert into public.platform_materials(id,kind) values('sud-nad-chatskim-9','Интерактивная игра') on conflict(id) do update set kind=excluded.kind;
insert into public.platform_materials(id,kind) values('ustny-rasskaz-5','Комплект для урока') on conflict(id) do update set kind=excluded.kind;
insert into public.platform_materials(id,kind) values('snowman-orthography-5','Интерактивная игра') on conflict(id) do update set kind=excluded.kind;
insert into public.platform_materials(id,kind) values('ice-gifts-24','Интерактивная игра') on conflict(id) do update set kind=excluded.kind;
insert into public.platform_materials(id,kind) values('mumu-usadba-5','Интерактивная игра') on conflict(id) do update set kind=excluded.kind;
insert into public.platform_materials(id,kind) values('word-keepers-6','Интерактивная игра') on conflict(id) do update set kind=excluded.kind;
insert into public.platform_materials(id,kind) values('lexikon-keeper-5','Интерактивная игра') on conflict(id) do update set kind=excluded.kind;
insert into public.platform_materials(id,kind) values('slovoobrazovatelnaya-laboratoriya-6','Интерактивная игра') on conflict(id) do update set kind=excluded.kind;
insert into public.platform_materials(id,kind) values('night-before-christmas-5','Интерактивная игра') on conflict(id) do update set kind=excluded.kind;
insert into public.platform_materials(id,kind) values('bunny-game','Интерактивная игра') on conflict(id) do update set kind=excluded.kind;
insert into public.platform_materials(id,kind) values('fairy-game','Интерактивная игра') on conflict(id) do update set kind=excluded.kind;
insert into public.platform_materials(id,kind) values('folklore-6','Тренажёр') on conflict(id) do update set kind=excluded.kind;
insert into public.platform_materials(id,kind) values('styles-6','Тренажёр') on conflict(id) do update set kind=excluded.kind;
insert into public.platform_materials(id,kind) values('syntax-detective-game','Интерактивная игра') on conflict(id) do update set kind=excluded.kind;
insert into public.platform_materials(id,kind) values('morfemika-game','Интерактивная игра') on conflict(id) do update set kind=excluded.kind;
insert into public.platform_materials(id,kind) values('oge','Материалы ОГЭ') on conflict(id) do update set kind=excluded.kind;
insert into public.platform_materials(id,kind) values('lexical-detective','Тренажёр') on conflict(id) do update set kind=excluded.kind;
insert into public.platform_materials(id,kind) values('ustny-plan','Конспект урока') on conflict(id) do update set kind=excluded.kind;
insert into public.platform_materials(id,kind) values('pushkin-memo','Памятка') on conflict(id) do update set kind=excluded.kind;
insert into public.platform_materials(id,kind) values('gogol-teacher','Методические рекомендации') on conflict(id) do update set kind=excluded.kind;
insert into public.platform_materials(id,kind) values('frazeologizmy-oge','Материалы ОГЭ') on conflict(id) do update set kind=excluded.kind;
insert into public.platform_materials(id,kind) values('trainer-builder','Инструмент') on conflict(id) do update set kind=excluded.kind;
insert into public.platform_materials(id,kind) values('prompt-builder','Авторские промпты') on conflict(id) do update set kind=excluded.kind;
insert into public.platform_materials(id,kind) values('prompts','Авторские промпты') on conflict(id) do update set kind=excluded.kind;
insert into public.platform_materials(id,kind) values('trainer-demo','Обучающее видео') on conflict(id) do update set kind=excluded.kind;
insert into public.platform_materials(id,kind) values('trainer-example','Тренажёр') on conflict(id) do update set kind=excluded.kind;
insert into public.platform_materials(id,kind) values('ryzhiy','МультУроки') on conflict(id) do update set kind=excluded.kind;
insert into public.platform_materials(id,kind) values('zamok','МультУроки') on conflict(id) do update set kind=excluded.kind;
insert into public.platform_materials(id,kind) values('spotlight-animals','Интерактивные карточки') on conflict(id) do update set kind=excluded.kind;
insert into public.platform_materials(id,kind) values('spotlight-birthday','Интерактивные карточки') on conflict(id) do update set kind=excluded.kind;
insert into public.platform_materials(id,kind) values('spotlight-blends','Интерактивные карточки') on conflict(id) do update set kind=excluded.kind;
insert into public.platform_materials(id,kind) values('spotlight-days','Интерактивные карточки') on conflict(id) do update set kind=excluded.kind;
insert into public.platform_materials(id,kind) values('spotlight-food-practice','Интерактивные карточки') on conflict(id) do update set kind=excluded.kind;
insert into public.platform_materials(id,kind) values('spotlight-food','Интерактивные карточки') on conflict(id) do update set kind=excluded.kind;
insert into public.platform_materials(id,kind) values('spotlight-home','Интерактивные карточки') on conflict(id) do update set kind=excluded.kind;
insert into public.platform_materials(id,kind) values('spotlight-letters','Интерактивные карточки') on conflict(id) do update set kind=excluded.kind;
insert into public.platform_materials(id,kind) values('spotlight-months','Интерактивные карточки') on conflict(id) do update set kind=excluded.kind;
insert into public.platform_materials(id,kind) values('spotlight-numbers-1-10','Интерактивные карточки') on conflict(id) do update set kind=excluded.kind;
insert into public.platform_materials(id,kind) values('spotlight-rooms','Интерактивные карточки') on conflict(id) do update set kind=excluded.kind;
insert into public.platform_materials(id,kind) values('spotlight-school','Интерактивные карточки') on conflict(id) do update set kind=excluded.kind;
insert into public.platform_materials(id,kind) values('spotlight-toys','Интерактивные карточки') on conflict(id) do update set kind=excluded.kind;
insert into public.platform_materials(id,kind) values('spotlight-yummy','Интерактивные карточки') on conflict(id) do update set kind=excluded.kind;
insert into public.platform_materials(id,kind) values('vpr-5','Материалы ВПР') on conflict(id) do update set kind=excluded.kind;
insert into public.platform_materials(id,kind) values('vpr-6','Материалы ВПР') on conflict(id) do update set kind=excluded.kind;
insert into public.platform_materials(id,kind) values('vpr-7','Материалы ВПР') on conflict(id) do update set kind=excluded.kind;
insert into public.platform_materials(id,kind) values('vpr-8','Материалы ВПР') on conflict(id) do update set kind=excluded.kind;
insert into platform_private.counter_registry(counter_key,material_id) values('download:materials/ustny-rasskaz-5/Ustny_Rasskaz_5_Teacher_Kit.zip','ustny-rasskaz-5') on conflict(counter_key) do nothing;
insert into platform_private.counter_registry(counter_key,material_id) values('download:games/snowman-orthography-5.html','snowman-orthography-5') on conflict(counter_key) do nothing;
insert into platform_private.counter_registry(counter_key,material_id) values('download:games/ice-gifts-24.html','ice-gifts-24') on conflict(counter_key) do nothing;
insert into platform_private.counter_registry(counter_key,material_id) values('download:games/mumu-usadba-5.html','mumu-usadba-5') on conflict(counter_key) do nothing;
insert into platform_private.counter_registry(counter_key,material_id) values('download:downloads/word-keepers-6.zip','word-keepers-6') on conflict(counter_key) do nothing;
insert into platform_private.counter_registry(counter_key,material_id) values('download:downloads/lexikon-offline.zip','lexikon-keeper-5') on conflict(counter_key) do nothing;
insert into platform_private.counter_registry(counter_key,material_id) values('download:games/slovoobrazovatelnaya-laboratoriya-6.html','slovoobrazovatelnaya-laboratoriya-6') on conflict(counter_key) do nothing;
insert into platform_private.counter_registry(counter_key,material_id) values('download:games/night-before-christmas-5.html','night-before-christmas-5') on conflict(counter_key) do nothing;
insert into platform_private.counter_registry(counter_key,material_id) values('download:downloads/bunny-pushkin-6.zip','bunny-game') on conflict(counter_key) do nothing;
insert into platform_private.counter_registry(counter_key,material_id) values('download:downloads/pushkin-fairy-tales-5.zip','fairy-game') on conflict(counter_key) do nothing;
insert into platform_private.counter_registry(counter_key,material_id) values('download:games/folklore-6.html','folklore-6') on conflict(counter_key) do nothing;
insert into platform_private.counter_registry(counter_key,material_id) values('download:games/styles-6.html','styles-6') on conflict(counter_key) do nothing;
insert into platform_private.counter_registry(counter_key,material_id) values('download:games/syntax-detective-5.html','syntax-detective-game') on conflict(counter_key) do nothing;
insert into platform_private.counter_registry(counter_key,material_id) values('download:games/morfemika-5.html','morfemika-game') on conflict(counter_key) do nothing;
insert into platform_private.counter_registry(counter_key,material_id) values('download:games/lexical-detective.html','lexical-detective') on conflict(counter_key) do nothing;
insert into platform_private.counter_registry(counter_key,material_id) values('download:materials/ustny-rasskaz-5/Plan_uroka_45_min_i_zadaniya.docx','ustny-plan') on conflict(counter_key) do nothing;
insert into platform_private.counter_registry(counter_key,material_id) values('download:materials/ustny-rasskaz-5/Plan_uroka.html','ustny-plan') on conflict(counter_key) do nothing;
insert into platform_private.counter_registry(counter_key,material_id) values('download:downloads/pushkin-fairy-tales-5.pdf','pushkin-memo') on conflict(counter_key) do nothing;
insert into platform_private.counter_registry(counter_key,material_id) values('download:games/night-before-christmas-5-teacher.html','gogol-teacher') on conflict(counter_key) do nothing;
insert into platform_private.counter_registry(counter_key,material_id) values('download:games/night-before-christmas-5-keys.html','gogol-teacher') on conflict(counter_key) do nothing;
insert into platform_private.counter_registry(counter_key,material_id) values('download:oge-2027/trainers/frazeologizmy-01.html','frazeologizmy-oge') on conflict(counter_key) do nothing;
insert into platform_private.counter_registry(counter_key,material_id) values('download:assets/create-trainer-demo.mp4','trainer-demo') on conflict(counter_key) do nothing;
insert into platform_private.counter_registry(counter_key,material_id) values('download:examples/moy-trenazher.html','trainer-example') on conflict(counter_key) do nothing;
insert into platform_private.counter_registry(counter_key,material_id) values('download:multuroki/media/ryzhiy.mp4','ryzhiy') on conflict(counter_key) do nothing;
insert into platform_private.counter_registry(counter_key,material_id) values('download:multuroki/worksheets/ryzhiy.html','ryzhiy') on conflict(counter_key) do nothing;
insert into platform_private.counter_registry(counter_key,material_id) values('download:multuroki/practice/ryzhiy.html','ryzhiy') on conflict(counter_key) do nothing;
insert into platform_private.counter_registry(counter_key,material_id) values('download:multuroki/media/zamok.mp4','zamok') on conflict(counter_key) do nothing;
insert into platform_private.counter_registry(counter_key,material_id) values('download:multuroki/worksheets/zamok.html','zamok') on conflict(counter_key) do nothing;
insert into platform_private.counter_registry(counter_key,material_id) values('download:multuroki/practice/zamok.html','zamok') on conflict(counter_key) do nothing;
insert into platform_private.counter_registry(counter_key,material_id) values('download:vpr/trainers/5.html','vpr-5') on conflict(counter_key) do nothing;
insert into platform_private.counter_registry(counter_key,material_id) values('download:vpr/trainers/6.html','vpr-6') on conflict(counter_key) do nothing;
insert into platform_private.counter_registry(counter_key,material_id) values('download:vpr/trainers/7.html','vpr-7') on conflict(counter_key) do nothing;
insert into platform_private.counter_registry(counter_key,material_id) values('download:vpr/trainers/8.html','vpr-8') on conflict(counter_key) do nothing;
-- END GENERATED REGISTRY
commit;
