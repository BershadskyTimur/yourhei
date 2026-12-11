-- Что делает: мелкие точечные исправления.
--   A) город у 25 вузов, где сейчас пусто или стоит округ («Middlesex County» у Harvard и MIT).
--      Значения взяты из официальных файлов проекта: data/generated/scorecard.json, cricos.json, studyin-cz.json.
--   B) убирает невозможные цены (11 € и 280 000 € в год в Финляндии; 20 и 500 крон в год в Чехии;
--      1–100 AUD за всю программу в Австралии). Цена не заменяется догадкой: станет «не указана».
--   C) добавляет https:// к 3 ссылкам подачи вида www.… (сейчас кнопка «Подать» у них не показывается).
--   D) снимает отметку «тестовое» с 8 настоящих опубликованных вузов: иначе повторный запуск supabase/seed.sql
--      (там есть delete ... where is_test) удалит их вместе с программами.
-- Как отменить: блок «ОТКАТ» в конце. Сначала выполните только «ПРЕДПРОСМОТР».
-- Порядок: после data-01 (удаление копий), если вы его делаете; сам по себе файл тоже работает.

-- ============================================================ ПРЕДПРОСМОТР (только чтение)
with new_city(country, slug, city) as (values
  ('US','berry-college','Mount Berry'), ('US','boston-college','Chestnut Hill'), ('US','case-western-reserve-university','Cleveland'),
  ('US','clemson-university','Clemson'), ('US','depaul-university','Chicago'), ('US','east-carolina-university','Greenville'),
  ('US','florida-international-university','Miami'), ('US','george-washington-university','Washington'), ('US','harvard-university','Cambridge'),
  ('US','hofstra-university','Hempstead'), ('US','massachusetts-institute-of-technology','Cambridge'), ('US','mount-st-joseph-university','Cincinnati'),
  ('US','pepperdine-university','Malibu'), ('US','stanford-university','Stanford'), ('US','university-of-arkansas','Fayetteville'),
  ('US','university-of-california-merced','Merced'), ('US','university-of-california-santa-barbara','Santa Barbara'),
  ('US','university-of-central-florida','Orlando'), ('US','university-of-iowa','Iowa City'), ('US','university-of-nevada-las-vegas','Las Vegas'),
  ('US','university-of-rhode-island','Kingston'), ('US','university-of-south-florida','Tampa'), ('US','vanderbilt-university','Nashville'),
  ('AU','adelaide-university','Adelaide'), ('CZ','college-of-european-and-regional-studies','České Budějovice')
)
select i.country, i.slug, i.city as city_now, n.city as city_new
from new_city n join public.institutions i on i.country = n.country and i.slug = n.slug order by 1, 2;

select i.country, i.slug, p.names->>'en' as programme, p.tuition
from public.programs p join public.institutions i on i.id = p.institution_id
where (p.requirements->>'source' = 'opintopolku' and jsonb_path_exists(p.tuition, '$[*] ? ((@.amount > 0 && @.amount < 1000) || @.amount > 100000)'))
   or (p.requirements->>'source' = 'studyin_cz'  and jsonb_path_exists(p.tuition, '$[*] ? (@.currency == "CZK" && @.amount > 0 && @.amount < 1000)'))
   or (p.requirements->>'source' = 'cricos'      and jsonb_path_exists(p.tuition, '$[*] ? (@.amount > 0 && @.amount <= 100)'))
order by 1, 2;

select i.slug, p.application_url from public.programs p join public.institutions i on i.id = p.institution_id where p.application_url ~* '^www\.';
select country, slug from public.institutions where is_test and status = 'published' order by 1, 2;

-- ============================================================ ИЗМЕНЕНИЕ
begin;
set local statement_timeout = '5min';
create schema if not exists backup;

create temporary table new_city(country text, slug text, city text) on commit drop;
insert into new_city values
  ('US','berry-college','Mount Berry'), ('US','boston-college','Chestnut Hill'), ('US','case-western-reserve-university','Cleveland'),
  ('US','clemson-university','Clemson'), ('US','depaul-university','Chicago'), ('US','east-carolina-university','Greenville'),
  ('US','florida-international-university','Miami'), ('US','george-washington-university','Washington'), ('US','harvard-university','Cambridge'),
  ('US','hofstra-university','Hempstead'), ('US','massachusetts-institute-of-technology','Cambridge'), ('US','mount-st-joseph-university','Cincinnati'),
  ('US','pepperdine-university','Malibu'), ('US','stanford-university','Stanford'), ('US','university-of-arkansas','Fayetteville'),
  ('US','university-of-california-merced','Merced'), ('US','university-of-california-santa-barbara','Santa Barbara'),
  ('US','university-of-central-florida','Orlando'), ('US','university-of-iowa','Iowa City'), ('US','university-of-nevada-las-vegas','Las Vegas'),
  ('US','university-of-rhode-island','Kingston'), ('US','university-of-south-florida','Tampa'), ('US','vanderbilt-university','Nashville'),
  ('AU','adelaide-university','Adelaide'), ('CZ','college-of-european-and-regional-studies','České Budějovice');

create table backup.city_20261210 as
select i.id, i.city from public.institutions i join new_city n on i.country = n.country and i.slug = n.slug;

update public.institutions i set city = jsonb_build_object('en', n.city, 'original', n.city)
from new_city n
where i.country = n.country and i.slug = n.slug
  and (coalesce(i.city->>'en', i.city->>'original', '') = '' or i.city->>'en' ~* 'county');

create table backup.tuition_20261210 as
select id, tuition from public.programs
where (requirements->>'source' = 'opintopolku' and jsonb_path_exists(tuition, '$[*] ? ((@.amount > 0 && @.amount < 1000) || @.amount > 100000)'))
   or (requirements->>'source' = 'studyin_cz'  and jsonb_path_exists(tuition, '$[*] ? (@.currency == "CZK" && @.amount > 0 && @.amount < 1000)'))
   or (requirements->>'source' = 'cricos'      and jsonb_path_exists(tuition, '$[*] ? (@.amount > 0 && @.amount <= 100)'));

update public.programs p set tuition = '[]'::jsonb from backup.tuition_20261210 b where p.id = b.id;

create table backup.apply_url_20261210 as
select id, application_url from public.programs where application_url ~* '^www\.';
update public.programs p set application_url = 'https://' || p.application_url from backup.apply_url_20261210 b where p.id = b.id;

create table backup.is_test_20261210 as
select id from public.institutions where is_test and status = 'published';
update public.institutions i set is_test = false from backup.is_test_20261210 b where i.id = b.id;

select (select count(*) from backup.city_20261210) as cities,
       (select count(*) from backup.tuition_20261210) as prices,
       (select count(*) from backup.apply_url_20261210) as urls,
       (select count(*) from backup.is_test_20261210) as test_flags;
commit;

-- Эти же цены есть в локальных файлах data/generated/*.json: повторная загрузка вернёт их,
-- пока в скриптах нет проверки на разумные границы (см. data-quality.md).

-- ============================================================ ОТКАТ
-- begin;
-- update public.institutions i set city = b.city from backup.city_20261210 b where i.id = b.id;
-- update public.programs p set tuition = b.tuition from backup.tuition_20261210 b where p.id = b.id;
-- update public.programs p set application_url = b.application_url from backup.apply_url_20261210 b where p.id = b.id;
-- update public.institutions i set is_test = true from backup.is_test_20261210 b where i.id = b.id;
-- commit;
