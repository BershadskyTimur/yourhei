-- Безопасность YourHEI, находка 6: вошедший пользователь не может записать в базу мегабайты.
-- НЕ ЗАПУСКАЛОСЬ. Supabase -> SQL Editor -> Run. Можно запускать повторно.
-- "not valid" означает: старые строки не перепроверяются, правило действует на новые записи и изменения.
-- Пределы взяты с большим запасом относительно того, что умеет отправить сам сайт.

begin;

alter table public.survey_attempts drop constraint if exists survey_attempts_answers_size;
alter table public.survey_attempts add constraint survey_attempts_answers_size
  check (pg_column_size(answers) <= 30000) not valid;

alter table public.user_documents drop constraint if exists user_documents_details_size;
alter table public.user_documents add constraint user_documents_details_size
  check (pg_column_size(details) <= 6000) not valid;

alter table public.profiles drop constraint if exists profiles_sizes;
alter table public.profiles add constraint profiles_sizes
  check (pg_column_size(citizenships) <= 5000
     and pg_column_size(target_regions) <= 5000
     and pg_column_size(target_countries) <= 5000
     and pg_column_size(target_types) <= 1000
     and char_length(coalesce(display_currency, '')) <= 8) not valid;

-- не больше 100 прохождений опроса на человека
create or replace function public.limit_survey_attempts()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is not null and (select count(*) from public.survey_attempts where user_id = new.user_id) >= 100 then
    raise exception 'survey attempts limit reached' using errcode = 'P0001';
  end if;
  return new;
end;
$$;
revoke all on function public.limit_survey_attempts() from public, anon, authenticated;
drop trigger if exists survey_attempts_limit on public.survey_attempts;
create trigger survey_attempts_limit before insert on public.survey_attempts
  for each row execute function public.limit_survey_attempts();

commit;

-- После запуска: откройте профиль, измените что-нибудь и сохраните; пройдите 2-3 вопроса опроса.
