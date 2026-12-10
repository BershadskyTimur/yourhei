-- The list of thin institution pages for data/generated/thin-institutions.json (the sitemap leaves them out).
-- Thin = a published institution with published programmes, none of which has a yearly price for students from abroad, is free,
-- or has an application deadline from today on. The same rule as isThinInstitution in src/lib/seo/institution-meta.ts, which each
-- page applies to itself (that one decides the noindex; this list only keeps the sitemap in step).
-- "expiring" lists the institutions offered only because of a date ahead (no price and nothing free, or a college, see
-- src/lib/seo/index-gate.ts), with their last date: the sitemap drops each of them the day after it, without a new run.
--
-- When to run: after loading or changing programmes (prices, deadlines), and now and then as deadlines pass.
-- How: Supabase -> SQL Editor -> paste this file -> Run (about 35 seconds; it reads every programme), copy the single value of the
-- "file" column into data/generated/thin-institutions.json, commit. Reads only; changes nothing in the database.

with inst as (
  select i.id, lower(i.country) as country, i.slug, i.type
  from public.institutions i
  where i.status = 'published'
    and exists (select 1 from public.programs p where p.institution_id = i.id and p.status = 'published')
), priced as (
  select distinct p.institution_id
  from public.programs p
  where p.status = 'published'
    and (
      p.free is true
      -- a price line for students from abroad that gives a yearly figure (as tuitionRange in src/lib/seo/tuition-range.ts)
      or exists (
        select 1 from jsonb_array_elements(case when jsonb_typeof(p.tuition) = 'array' then p.tuition else '[]'::jsonb end) t
        where nullif(t->>'currency', '') is not null
          and coalesce(t->>'applies_to', 'all') not in ('eu', 'domestic')
          and (t->>'amount') ~ '^[0-9]+(\.[0-9]+)?$' and (t->>'amount')::numeric > 0
          and (t->>'period' in ('year', 'semester') or (t->>'period' = 'total' and coalesce(p.duration_years, 0) > 0))
      )
    )
), entries as (
  select p.id as program_id, p.institution_id, d->>'date' as date,
         coalesce(nullif(d->>'applies_to', ''), 'all') in ('all', 'international') as for_international
  from public.programs p
  cross join lateral jsonb_array_elements(case when jsonb_typeof(p.deadlines) = 'array' then p.deadlines else '[]'::jsonb end) d
  where p.status = 'published' and coalesce(d->>'intake', '') <> '' and coalesce(d->>'date', '') <> ''
), shown as (
  -- the dates a programme shows (visibleDeadlines in src/lib/institutions/deadlines.ts): those for students from abroad, else any
  select e.institution_id, e.date
  from entries e
  where e.for_international
     or not exists (select 1 from entries o where o.program_id = e.program_id and o.for_international)
), dated as (
  select institution_id, max(date) as last_date from shown group by institution_id
), facts as (
  select inst.country, inst.slug, inst.type, dated.last_date,
         exists (select 1 from priced where priced.institution_id = inst.id) as has_price
  from inst
  left join dated on dated.institution_id = inst.id
), thin as (
  select country, slug from facts
  where not has_price and (last_date is null or last_date < to_char(current_date, 'YYYY-MM-DD'))
), expiring as (
  -- an unranked college is offered only with a date ahead (the ranked ones are removed by hand: the database has no ranking)
  select country, slug, last_date from facts
  where last_date >= to_char(current_date, 'YYYY-MM-DD') and (not has_price or type = 'college')
), by_country as (
  select country, jsonb_agg(slug order by slug) as slugs from thin group by country
), expiring_by_country as (
  select country, jsonb_object_agg(slug, last_date) as dates from expiring group by country
)
select jsonb_pretty(jsonb_build_object(
  'generated', to_char(current_date, 'YYYY-MM-DD'),
  'count', (select count(*) from thin),
  'rule', 'Published institutions with published programmes, none of which has a yearly price for students from abroad, is free, or has an application deadline from the generation date on (the deadlines the page shows to students from abroad). Their pages carry noindex (src/lib/seo/institution-meta.ts, isThinInstitution) and are left out of the sitemap. "expiring" lists the institutions offered only because of an application date ahead (no price and nothing free, or an unranked college): the sitemap drops each one after that date. Regenerate with scripts/sql/thin-institutions.sql after loading data.',
  'items', (select coalesce(jsonb_object_agg(country, slugs), '{}'::jsonb) from by_country),
  'expiring', (select coalesce(jsonb_object_agg(country, dates), '{}'::jsonb) from expiring_by_country)
)) as file;
