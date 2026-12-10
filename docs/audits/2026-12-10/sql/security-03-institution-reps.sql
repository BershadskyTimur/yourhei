-- Безопасность YourHEI, находка 4: представитель заведения меняет только то, что показывает кабинет.
-- НЕ ЗАПУСКАЛОСЬ. Supabase -> SQL Editor -> Run. Можно запускать повторно.
-- Администратора, SQL Editor и скрипты загрузки это не затрагивает.
-- Основа функций — их действующие версии в базе на 10.12.2026.

begin;

create or replace function public.protect_institution_columns()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  wanted public.institutions%rowtype;
begin
  if auth.uid() is not null and not public.is_admin() then
    -- из присланного берутся только три поля кабинета, всё остальное остаётся как было
    wanted := new;
    new := old;
    new.website := wanted.website;
    new.dormitory := wanted.dormitory;
    new.description := wanted.description;
    new.updated_at := now();
    if pg_column_size(new.description) > 8000 or char_length(coalesce(new.website, '')) > 300
       or (new.website is not null and new.website !~* '^https?://') then
      raise exception 'description is too large or the website is not an http(s) address' using errcode = 'P0001';
    end if;
  end if;
  return new;
end;
$$;

create or replace function public.mark_rep_programme()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    if pg_column_size(new.names) > 2000 or pg_column_size(new.tuition) > 4000 or pg_column_size(new.deadlines) > 4000
       or coalesce(cardinality(new.languages), 0) > 12 or char_length(coalesce(new.application_url, '')) > 500
       or (new.application_url is not null and new.application_url !~* '^https?://') then
      raise exception 'programme data is too large or the link is not an http(s) address' using errcode = 'P0001';
    end if;
    -- новое: при изменении программы остальные поля проверяются, только если их действительно меняют
    -- (кабинет их не трогает; большие данные из загрузки не мешают представителю править цену)
    if tg_op = 'UPDATE' then
      if (new.requirements is distinct from old.requirements and pg_column_size(new.requirements) > 6000)
         or (new.application_fee is distinct from old.application_fee and pg_column_size(new.application_fee) > 1000)
         or (new.intakes is distinct from old.intakes and cardinality(new.intakes) > 12)
         or (new.academic_year is distinct from old.academic_year and char_length(new.academic_year) > 20) then
        raise exception 'programme data is too large' using errcode = 'P0001';
      end if;
    end if;
    -- новое: у новых программ ограничены те же поля и общее число добавленных заведением
    if tg_op = 'INSERT' then
      if pg_column_size(new.requirements) > 6000 or pg_column_size(new.application_fee) > 1000
         or coalesce(cardinality(new.intakes), 0) > 12 or char_length(coalesce(new.academic_year, '')) > 20 then
        raise exception 'programme data is too large' using errcode = 'P0001';
      end if;
      if (select count(*) from public.programs
           where institution_id = new.institution_id and requirements ->> 'source' = 'institution') >= 500 then
        raise exception 'too many programmes added by the institution' using errcode = 'P0001';
      end if;
    end if;
    new.requirements := jsonb_set(coalesce(new.requirements, '{}'::jsonb), '{source}', '"institution"');
    new.status := 'published';
    new.verified_at := now();
  end if;
  return new;
end;
$$;

commit;

-- Проверка вручную (если есть тестовый аккаунт-представитель): в кабинете измените сайт и описание — должно сохраниться.
