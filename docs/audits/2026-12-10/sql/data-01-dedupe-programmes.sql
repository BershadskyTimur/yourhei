-- Что делает: удаляет ТОЧНЫЕ копии программ (одно заведение, одинаковы все поля, кроме id и служебных дат).
-- Остаётся по одной строке (самая новая). Ожидается удалить 83 734 строки из 223 095
-- (scorecard 52 340, discoveruni 25 063, studyin_cz 3 200, cricos 3 128, studyinnl 3).
--
-- !!! НЕ ЗАПУСКАТЬ, пока не изменён порог MIN_PROGRAMMES в src/lib/seo/index-gate.ts !!!
-- Сейчас 69 страниц вузов США и Австралии открыты для Google только потому, что копии дают им 100+ программ.
-- После удаления копий НИ ОДНА из них не наберёт 100. Подробности — в data-quality.md, раздел 1.
--
-- Порядок: 1) выполнить только блок «ПРЕДПРОСМОТР»; 2) если числа сходятся, выполнить блок «УДАЛЕНИЕ»;
-- 3) выполнить «ПРОВЕРКУ»; 4) пересобрать списки (scripts/build-index-gate.mjs, scripts/build-k12.mjs,
-- scripts/sql/thin-institutions.sql, scripts/sql/study-fields.sql) и выложить сайт.
--
-- Как отменить: блок «ОТКАТ» в конце файла (работает, пока программы не загружали заново).
-- Копии восстанавливаются из оставшихся строк с прежними id; сохраняется только таблица соответствий
-- (занимает несколько мегабайт, а не полная копия) и строки источников.
-- Схема backup не видна через API сайта.

-- ============================================================ ПРЕДПРОСМОТР (только чтение)
with h as materialized (
  select md5(institution_id::text||'|'||names::text||'|'||level||'|'||coalesce(isced_f,'')||'|'||coalesce(languages::text,'')||'|'||
             coalesce(duration_years::text,'')||'|'||coalesce(format,'')||'|'||coalesce(intakes::text,'')||'|'||coalesce(tuition::text,'')||'|'||
             coalesce(free::text,'')||'|'||coalesce(requirements::text,'')||'|'||coalesce(deadlines::text,'')||'|'||
             coalesce(application_fee::text,'')||'|'||coalesce(application_url,'')||'|'||coalesce(academic_year,'')||'|'||status) as k,
         requirements->>'source' as source
  from public.programs
), g as (select k, min(source) as source, count(*) as n from h group by k)
select coalesce(source,'(none)') as source, sum(n-1) as rows_to_delete from g group by 1 having sum(n-1) > 0 order by 2 desc;

-- ============================================================ УДАЛЕНИЕ
begin;
set local statement_timeout = '15min';

create schema if not exists backup;

create table backup.programs_dedupe_20261210 as
with h as (
  select id, created_at, updated_at, verified_at,
         md5(institution_id::text||'|'||names::text||'|'||level||'|'||coalesce(isced_f,'')||'|'||coalesce(languages::text,'')||'|'||
             coalesce(duration_years::text,'')||'|'||coalesce(format,'')||'|'||coalesce(intakes::text,'')||'|'||coalesce(tuition::text,'')||'|'||
             coalesce(free::text,'')||'|'||coalesce(requirements::text,'')||'|'||coalesce(deadlines::text,'')||'|'||
             coalesce(application_fee::text,'')||'|'||coalesce(application_url,'')||'|'||coalesce(academic_year,'')||'|'||status) as k
  from public.programs
), r as (
  select id, created_at, updated_at, verified_at,
         first_value(id) over (partition by k order by created_at desc, id) as kept_id
  from h
)
select id as dup_id, kept_id, created_at, updated_at, verified_at from r where id <> kept_id;

alter table backup.programs_dedupe_20261210 add primary key (dup_id);

create table backup.sources_dedupe_20261210 as
select s.* from public.sources s
join backup.programs_dedupe_20261210 b on s.entity = 'program' and s.entity_id = b.dup_id::text;

delete from public.sources s
using backup.sources_dedupe_20261210 b
where s.id = b.id;

delete from public.programs p
using backup.programs_dedupe_20261210 b
where p.id = b.dup_id;

-- должно совпасть с суммой из предпросмотра (83 734, если данные не менялись)
select count(*) as deleted from backup.programs_dedupe_20261210;

commit;

-- ============================================================ ПРОВЕРКА И УБОРКА (по одной команде, вне транзакции)
select count(*) from public.programs;   -- ожидается около 139 361
vacuum analyze public.programs;
vacuum analyze public.sources;
-- По желанию, чтобы реально уменьшить размер базы (на пару минут блокирует таблицу, делать ночью):
-- vacuum full public.programs;

-- ============================================================ ОТКАТ
-- begin;
-- set local statement_timeout = '15min';
-- insert into public.programs (id, institution_id, names, level, isced_f, languages, duration_years, format, intakes, tuition, free,
--                              requirements, deadlines, application_fee, application_url, academic_year, status, verified_at, created_at, updated_at)
-- select b.dup_id, p.institution_id, p.names, p.level, p.isced_f, p.languages, p.duration_years, p.format, p.intakes, p.tuition, p.free,
--        p.requirements, p.deadlines, p.application_fee, p.application_url, p.academic_year, p.status, b.verified_at, b.created_at, b.updated_at
-- from backup.programs_dedupe_20261210 b join public.programs p on p.id = b.kept_id;
-- insert into public.sources select * from backup.sources_dedupe_20261210;
-- commit;
--
-- Когда откат точно не нужен: drop table backup.programs_dedupe_20261210, backup.sources_dedupe_20261210;
