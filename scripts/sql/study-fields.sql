-- The pages "Study <field> in <country>" that are offered to search engines (decision of 01.12.2026): those whose field is taught
-- by at least 10 institutions whose own pages are offered. The rest keep "noindex, follow" and are left out of the sitemap
-- (src/lib/seo/low-value-institutions.ts, isIndexedStudyField).
--
-- The offered institutions are counted with the rules of src/lib/seo/institution-index.ts written in SQL: published programmes,
-- not thin (a price for students from abroad, a free programme or an upcoming deadline), and not low value (index-gate.ts:
-- unranked schools, vocational and language schools and foundation providers, "Pty" colleges, unranked colleges without an upcoming
-- deadline, unranked US and Australian universities without a price and at least 50 programmes, institutions of the US territories
-- PR, GU, MP, AS, VI and research institutes: Max Planck and the like). A protected page counts.
-- Keep the list of protected slugs and the number 50 in step with protected-slugs.ts and MIN_PROGRAMMES in index-gate.ts.
--
-- When to run: after build-index-gate.mjs. How: Supabase -> SQL Editor -> paste -> Run (about 40 seconds, reads only), then put the
-- single value of the "fields" column into "studyFields" of data/generated/index-gate.json.

with facts as (
  select p.institution_id, count(*) as n,
    bool_or(p.free is true) as has_free,
    bool_or(exists (
      select 1 from jsonb_array_elements(case when jsonb_typeof(p.tuition) = 'array' then p.tuition else '[]'::jsonb end) t
      where nullif(t->>'currency', '') is not null
        and coalesce(t->>'applies_to', 'all') not in ('eu', 'domestic')
        and (t->>'amount') ~ '^[0-9]+(\.[0-9]+)?$' and (t->>'amount')::numeric > 0
        and (t->>'period' in ('year', 'semester') or (t->>'period' = 'total' and coalesce(p.duration_years, 0) > 0)))) as has_price,
    bool_or(exists (
      select 1 from jsonb_array_elements(case when jsonb_typeof(p.deadlines) = 'array' then p.deadlines else '[]'::jsonb end) d
      where coalesce(d->>'intake', '') <> '' and coalesce(d->>'date', '') >= to_char(current_date, 'YYYY-MM-DD'))) as has_dl
  from public.programs p where p.status = 'published' group by p.institution_id
), inst as (
  select i.id, i.country, i.type, i.slug, coalesce(i.names->>'en', i.names->>'original') as en, f.*,
    exists (select 1 from public.rankings r where r.institution_id = i.id and r.scope = 'world' and r.position ~ '^[0-9]') as ranked,
    i.slug in ('duke-university','harvard-university','university-of-gothenburg','university-of-twente','bentley-university',
      'technical-university-of-munich','karolinska-institutet','sodertorn-university','american-university-of-armenia','bilkent-university',
      'university-of-turku','jagiellonian-university','heaton-institute-of-technology','southern-illinois-university-edwardsville',
      'goldstone-college','malmo-university','linkoping-university','orebro-university','stockholm-university',
      'amsterdam-university-of-applied-sciences','rotterdam-university-of-applied-sciences','university-of-massachusetts-amherst',
      'thomas-jefferson-university','fisher-college','university-of-kansas','california-institute-of-technology','emory-university',
      'baylor-university') as protected
  from public.institutions i join facts f on f.institution_id = i.id
  where i.status = 'published'
), offered as (
  select id, country from inst
  where protected or (
    country not in ('PR', 'GU', 'MP', 'AS', 'VI')
    and en !~* '\m(max[- ]planck[- ](institute|zentrum|school)|fraunhofer[- ]institute|leibniz[- ]institute|helmholtz[- ](cent(re|er)|zentrum)|deutsches[- ]elektronen[- ]synchrotron|dkfz|german[- ]cancer[- ]research|diw[- ]berlin|german[- ]institute[- ]for[- ]economic[- ]research|institute[- ]of[- ]molecular[- ]biology)\M'
    and (has_price or has_free or has_dl)
    and (ranked or (
      type not in ('school', 'vocational', 'language_school', 'foundation')
      and not (type = 'college' and en ~* '\mpty\M')
      and not (type = 'college' and not has_dl)
      and not (type = 'university' and country in ('US', 'AU') and not (has_price and n >= 50))
    ))
  )
), per_field as (
  select o.country, left(p.isced_f, 3) as code, count(distinct o.id) as n
  from offered o join public.programs p on p.institution_id = o.id and p.status = 'published'
  where p.isced_f ~ '^[0-9]{3}'
  group by 1, 2
)
select jsonb_agg(lower(country) || '/' || code order by country, code) as fields from per_field where n >= 10;
