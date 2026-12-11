-- Что делает: у части вузов в базе две карточки — скрытый «черновик» из Wikidata (с рейтингами и русским названием)
-- и опубликованная карточка из реестра США/Великобритании (с программами, но без рейтинга и без русского названия).
-- Скрипт переносит с черновика на опубликованную карточку:
--   1) места в рейтингах (30 строк у 19 вузов: Columbia, Michigan, Purdue, Georgia Tech и др.);
--   2) названия на других языках, которых нет (45 вузов; только то, что уже есть в Wikidata, ничего не придумано);
--   3) номер Wikidata (чтобы повторная загрузка рейтингов не вернула их на черновик).
-- На 10.12.2026 предпросмотр даёт 45 пар (одна к одной).
--
-- Перед запуском: выполните только блок «ПРЕДПРОСМОТР» и глазами проверьте пары (слева черновик, справа сайт).
-- После запуска: node scripts/build-ranked.mjs, node scripts/build-index-gate.mjs, scripts/sql/thin-institutions.sql,
-- затем выложить сайт. 15 вузов США с мировым рейтингом должны открыться для Google.
-- Как отменить: блок «ОТКАТ» в конце.

-- ============================================================ ПРЕДПРОСМОТР (только чтение)
with ranked_pairs(d_slug, p_slug) as (values
  ('pennsylvania-state-university','pennsylvania-state-university-main-campus'),
  ('arizona-state-university','arizona-state-university-campus-immersion'),
  ('city-university-of-london','city-st-george-s-university-of-london-gb'),
  ('colorado-state-university','colorado-state-university-fort-collins'),
  ('columbia-university','columbia-university-in-the-city-of-new-york'),
  ('georgia-tech','georgia-institute-of-technology-main-campus'),
  ('north-carolina-state-university','north-carolina-state-university-at-raleigh'),
  ('ohio-state-university','ohio-state-university-main-campus'),
  ('purdue-university','purdue-university-main-campus'),
  ('texas-a-m-university','texas-a-m-university-college-station'),
  ('tulane-university','tulane-university-of-louisiana'),
  ('university-of-hawai-i-at-manoa','university-of-hawaii-at-manoa'),
  ('university-of-maryland','university-of-maryland-college-park'),
  ('university-of-michigan','university-of-michigan-ann-arbor'),
  ('university-of-minnesota','university-of-minnesota-twin-cities'),
  ('university-of-pittsburgh','university-of-pittsburgh-pittsburgh-campus'),
  ('university-of-south-carolina','university-of-south-carolina-columbia'),
  ('university-of-virginia','university-of-virginia-main-campus'),
  ('virginia-tech','virginia-polytechnic-institute-and-state-university')
), i as (
  select id, country, slug, status, names, location,
         lower(regexp_replace(regexp_replace(coalesce(website,''), '^https?://(www\.)?', '', 'i'), '/+$', '')) as site
  from public.institutions
), pairs as (
  select d.id as d_id, p.id as p_id
  from ranked_pairs r
  join i d on d.slug = r.d_slug and d.status = 'draft' and d.country in ('US','GB')
  join i p on p.slug = r.p_slug and p.status = 'published' and p.country = d.country
  union
  select d.id, p.id
  from i p
  join i d on d.country = p.country and d.site = p.site and d.status = 'draft' and p.site <> ''
          and extensions.st_distance(p.location, d.location) < 5000 and coalesce(d.names->>'ru','') <> ''
  where p.status = 'published' and coalesce(p.names->>'ru','') = ''
)
select d.country, d.names->>'en' as draft_name, p.names->>'en' as site_name, d.names->>'ru' as ru_name,
       (select count(*) from public.rankings r where r.institution_id = d.id) as rankings_to_move,
       count(*) over (partition by p.id) as drafts_for_this_page
from pairs x join public.institutions d on d.id = x.d_id join public.institutions p on p.id = x.p_id
order by rankings_to_move desc, site_name;

-- ============================================================ ИЗМЕНЕНИЕ
begin;
create schema if not exists backup;

create table backup.twin_pairs_20261210 as
with ranked_pairs(d_slug, p_slug) as (values
  ('pennsylvania-state-university','pennsylvania-state-university-main-campus'),
  ('arizona-state-university','arizona-state-university-campus-immersion'),
  ('city-university-of-london','city-st-george-s-university-of-london-gb'),
  ('colorado-state-university','colorado-state-university-fort-collins'),
  ('columbia-university','columbia-university-in-the-city-of-new-york'),
  ('georgia-tech','georgia-institute-of-technology-main-campus'),
  ('north-carolina-state-university','north-carolina-state-university-at-raleigh'),
  ('ohio-state-university','ohio-state-university-main-campus'),
  ('purdue-university','purdue-university-main-campus'),
  ('texas-a-m-university','texas-a-m-university-college-station'),
  ('tulane-university','tulane-university-of-louisiana'),
  ('university-of-hawai-i-at-manoa','university-of-hawaii-at-manoa'),
  ('university-of-maryland','university-of-maryland-college-park'),
  ('university-of-michigan','university-of-michigan-ann-arbor'),
  ('university-of-minnesota','university-of-minnesota-twin-cities'),
  ('university-of-pittsburgh','university-of-pittsburgh-pittsburgh-campus'),
  ('university-of-south-carolina','university-of-south-carolina-columbia'),
  ('university-of-virginia','university-of-virginia-main-campus'),
  ('virginia-tech','virginia-polytechnic-institute-and-state-university')
), i as (
  select id, country, slug, status, names, location,
         lower(regexp_replace(regexp_replace(coalesce(website,''), '^https?://(www\.)?', '', 'i'), '/+$', '')) as site
  from public.institutions
)
select d.id as d_id, p.id as p_id
from ranked_pairs r
join i d on d.slug = r.d_slug and d.status = 'draft' and d.country in ('US','GB')
join i p on p.slug = r.p_slug and p.status = 'published' and p.country = d.country
union
select d.id, p.id
from i p
join i d on d.country = p.country and d.site = p.site and d.status = 'draft' and p.site <> ''
        and extensions.st_distance(p.location, d.location) < 5000 and coalesce(d.names->>'ru','') <> ''
where p.status = 'published' and coalesce(p.names->>'ru','') = '';

create table backup.twin_institutions_20261210 as
select id, names, external_ids from public.institutions
where id in (select d_id from backup.twin_pairs_20261210 union select p_id from backup.twin_pairs_20261210);

create table backup.twin_rankings_20261210 as
select id, institution_id from public.rankings where institution_id in (select d_id from backup.twin_pairs_20261210);

-- названия (то, что уже есть на опубликованной карточке, не меняется) и номер Wikidata
update public.institutions p set
  names = d.names || p.names,
  external_ids = case when d.external_ids ? 'wikidata'
                      then jsonb_build_object('wikidata', d.external_ids->>'wikidata') || coalesce(p.external_ids, '{}'::jsonb)
                      else p.external_ids end
from backup.twin_pairs_20261210 x join public.institutions d on d.id = x.d_id
where p.id = x.p_id;

update public.institutions d set external_ids = d.external_ids - 'wikidata'
from backup.twin_pairs_20261210 x
where d.id = x.d_id and d.external_ids ? 'wikidata';

update public.rankings r set institution_id = x.p_id
from backup.twin_pairs_20261210 x
where r.institution_id = x.d_id
  and not exists (select 1 from public.rankings o where o.institution_id = x.p_id and o.name = r.name and o.year = r.year);

select (select count(*) from backup.twin_pairs_20261210) as pairs,
       (select count(*) from backup.twin_rankings_20261210 b join public.rankings r on r.id = b.id and r.institution_id <> b.institution_id) as rankings_moved;
commit;

-- По желанию (отдельным решением): черновики-близнецы всё ещё видны на карте второй точкой. Удаление необратимо
-- без копии, поэтому сначала копия. Раскомментируйте, только если уверены.
-- begin;
-- create table backup.twin_drafts_deleted_20261210 as
--   select i.* from public.institutions i join backup.twin_pairs_20261210 x on x.d_id = i.id;
-- delete from public.institutions i using backup.twin_pairs_20261210 x
--   where i.id = x.d_id and i.status = 'draft'
--     and not exists (select 1 from public.programs p where p.institution_id = i.id)
--     and not exists (select 1 from public.favorites f where f.institution_id = i.id)
--     and not exists (select 1 from public.reviews v where v.institution_id = i.id)
--     and not exists (select 1 from public.scholarships s where s.institution_id = i.id)
--     and not exists (select 1 from public.rankings r where r.institution_id = i.id)
--     and not exists (select 1 from public.institution_reps pr where pr.institution_id = i.id);
-- commit;

-- ============================================================ ОТКАТ
-- begin;
-- update public.institutions i set names = b.names, external_ids = b.external_ids
--   from backup.twin_institutions_20261210 b where i.id = b.id;
-- update public.rankings r set institution_id = b.institution_id
--   from backup.twin_rankings_20261210 b where r.id = b.id;
-- commit;
