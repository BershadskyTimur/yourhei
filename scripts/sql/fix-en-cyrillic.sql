-- Removes Russian text that sits in the English ('en') key of the texts of institutions and programmes.
-- The site (src/lib/institutions/localized.ts) already ignores such an 'en' value on /en pages and shows the original name instead;
-- this script cleans the database itself. Run it in the Supabase SQL Editor, one block at a time (the blocks are separate on purpose).
-- Cyrillic test: ~ '[А-Яа-яЁё]'

-- ===== 1. LOOK: how many rows are polluted (changes nothing) ===================================================================
select 'institutions.names' as field, count(*) from public.institutions where names->>'en' ~ '[А-Яа-яЁё]'
union all select 'institutions.city', count(*) from public.institutions where city->>'en' ~ '[А-Яа-яЁё]'
union all select 'institutions.description', count(*) from public.institutions where description->>'en' ~ '[А-Яа-яЁё]'
union all select 'programs.names', count(*) from public.programs where names->>'en' ~ '[А-Яа-яЁё]'
union all select 'programs.description', count(*) from public.programs where description->>'en' ~ '[А-Яа-яЁё]';

-- the rows themselves (institutions): first 200
select slug, country, names->>'en' as en_name, names->>'original' as original, city->>'en' as en_city
from public.institutions
where names->>'en' ~ '[А-Яа-яЁё]' or city->>'en' ~ '[А-Яа-яЁё]'
order by country, slug limit 200;

-- ===== 2. BACKUP: keep the old values (run once) ===============================================================================
create table if not exists public.backup_en_cyrillic_20261214 as
select 'institutions' as tbl, id, names, city, description from public.institutions
where names->>'en' ~ '[А-Яа-яЁё]' or city->>'en' ~ '[А-Яа-яЁё]' or description->>'en' ~ '[А-Яа-яЁё]';

-- ===== 3. CLEAN: delete the polluted 'en' key (the page then falls back to 'original') ========================================
-- names: only where the original name is not Cyrillic itself (otherwise there would be nothing to fall back to: check those by hand)
update public.institutions
set names = names - 'en'
where names->>'en' ~ '[А-Яа-яЁё]' and coalesce(names->>'original', '') !~ '[А-Яа-яЁё]' and coalesce(names->>'original', '') <> '';

update public.institutions
set city = city - 'en'
where city->>'en' ~ '[А-Яа-яЁё]' and coalesce(city->>'original', '') !~ '[А-Яа-яЁё]';

update public.institutions set description = description - 'en' where description->>'en' ~ '[А-Яа-яЁё]';

update public.programs
set names = names - 'en'
where names->>'en' ~ '[А-Яа-яЁё]' and coalesce(names->>'original', '') !~ '[А-Яа-яЁё]' and coalesce(names->>'original', '') <> '';

update public.programs set description = description - 'en' where description->>'en' ~ '[А-Яа-яЁё]';

-- ===== 4. LEFT OVER: rows that still need a person (their original is Cyrillic or missing) =====================================
select slug, country, names from public.institutions where names->>'en' ~ '[А-Яа-яЁё]' order by country, slug limit 200;

-- Undo (if needed): update public.institutions i set names = b.names, city = b.city, description = b.description
--   from public.backup_en_cyrillic_20261214 b where b.id = i.id;
