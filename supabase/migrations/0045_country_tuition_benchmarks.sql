-- YourHEI: the yearly tuition benchmark of each country (Module A of the institution page, decision of 01.12.2026).
-- NOT APPLIED YET: run it only with the owner's go-ahead. Run AFTER 0044. Safe to run again. Paste into Supabase -> SQL Editor -> Run.
--
-- For every published institution with priced programmes: its typical yearly price for students from abroad, the median of its
-- programmes' yearly prices (one line per programme: the first line for students from abroad with an amount; a semester counts
-- twice, a total price is divided by the length of the programme), in the currency most of its programmes use. Then per country,
-- in the currency most of its institutions use: the median, the 10th, 25th, 75th and 90th percentiles and the number of institutions.
-- The same rule as typicalYearly in src/lib/seo/tuition-range.ts.
--
-- The site does not call this function on a page: it reads all programmes (about 40 seconds), far too slow for a visitor. It is
-- materialised once into a small table that the site, or scripts/build-tuition-benchmarks.mjs, reads (about 3 KB), and refreshed
-- with "select public.refresh_country_tuition_benchmarks();" after loading data (or daily with pg_cron, if it is turned on).
-- Until this migration is applied the site uses data/generated/tuition-benchmarks.json, made with the same query.

create table if not exists public.country_tuition_benchmarks (
  country char(2) primary key,
  currency text not null,
  institutions int not null,
  p10 numeric not null,
  p25 numeric not null,
  median numeric not null,
  p75 numeric not null,
  p90 numeric not null,
  refreshed_at timestamptz not null default now()
);

alter table public.country_tuition_benchmarks enable row level security;
drop policy if exists "benchmarks are public" on public.country_tuition_benchmarks;
create policy "benchmarks are public" on public.country_tuition_benchmarks for select to anon, authenticated using (true);

create or replace function public.refresh_country_tuition_benchmarks()
returns int
language plpgsql
volatile
security definer
set search_path = public
set statement_timeout = '120s'
as $$
declare
  n int;
begin
  delete from public.country_tuition_benchmarks;
  with line as (
    -- the first line of each programme that gives a yearly price for students from abroad
    select distinct on (p.id) p.institution_id, t.v->>'currency' as currency,
      case t.v->>'period'
        when 'year' then (t.v->>'amount')::numeric
        when 'semester' then (t.v->>'amount')::numeric * 2
        else (t.v->>'amount')::numeric / greatest(p.duration_years, 1) -- a short course is paid once
      end as yearly
    from public.programs p
    cross join lateral jsonb_array_elements(case when jsonb_typeof(p.tuition) = 'array' then p.tuition else '[]'::jsonb end) with ordinality as t(v, ord)
    where p.status = 'published'
      and nullif(t.v->>'currency', '') is not null
      and coalesce(t.v->>'applies_to', 'all') not in ('eu', 'domestic')
      and (t.v->>'amount') ~ '^[0-9]+(\.[0-9]+)?$' and (t.v->>'amount')::numeric > 0
      and (t.v->>'period' in ('year', 'semester') or (t.v->>'period' = 'total' and coalesce(p.duration_years, 0) > 0))
    order by p.id, t.ord
  ), inst_currency as (
    select distinct on (institution_id) institution_id, currency
    from line group by institution_id, currency
    order by institution_id, count(*) desc, currency
  ), inst as (
    select i.country, l.currency, percentile_cont(0.5) within group (order by l.yearly) as typical
    from line l
    join inst_currency c on c.institution_id = l.institution_id and c.currency = l.currency
    join public.institutions i on i.id = l.institution_id and i.status = 'published'
    where i.country not in ('PR', 'GU', 'MP', 'AS', 'VI')
    group by i.id, i.country, l.currency
  ), country_currency as (
    select distinct on (country) country, currency from inst group by country, currency order by country, count(*) desc, currency
  )
  insert into public.country_tuition_benchmarks (country, currency, institutions, p10, p25, median, p75, p90)
  select x.country, x.currency, count(*),
    round(percentile_cont(0.10) within group (order by x.typical)::numeric),
    round(percentile_cont(0.25) within group (order by x.typical)::numeric),
    round(percentile_cont(0.50) within group (order by x.typical)::numeric),
    round(percentile_cont(0.75) within group (order by x.typical)::numeric),
    round(percentile_cont(0.90) within group (order by x.typical)::numeric)
  from inst x join country_currency cc on cc.country = x.country and cc.currency = x.currency
  group by x.country, x.currency
  having count(*) >= 5;
  get diagnostics n = row_count;
  return n;
end;
$$;

revoke all on function public.refresh_country_tuition_benchmarks() from public, anon, authenticated;

select public.refresh_country_tuition_benchmarks();
