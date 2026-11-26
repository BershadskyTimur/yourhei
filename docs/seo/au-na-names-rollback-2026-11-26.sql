-- Rollback for the rename of 18 CRICOS providers named "N/A" (26.11.2026, owner approved).
-- Old values: names = {"en": <old>, "original": <old>}. Slugs were not changed.
update institutions set names = jsonb_build_object('en', v.n, 'original', v.n)
from (values
 ('n-a','N/A'),('n-a-03756j','N/A'),('n-a-03788a','n/a'),('n-a-03800k','N/A'),('n-a-03808b','N/A'),('n-a-03815c','N/A'),
 ('n-a-03817a','N/A'),('n-a-03843k','N/A'),('n-a-04152g','N/A'),('n-a-04274h','N/A'),('n-a-04275g','N/A'),('n-a-04338h','N/A'),
 ('n-a-04368b','N/A'),('n-a-04378m','N/A'),('n-a-04382d','N/A'),('n-a-04394m','N/A'),('na','NA'),('na-03811g','NA')
) as v(slug, n)
where institutions.country = 'AU' and institutions.slug = v.slug;
