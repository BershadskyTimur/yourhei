-- Безопасность YourHEI, находка 12: "уборка" прав (убирает большую часть предупреждений Supabase Advisors).
-- НЕ ЗАПУСКАЛОСЬ. Supabase -> SQL Editor -> Run. Можно запускать повторно.
-- ВАЖНО: у функции is_admin() права гостя НЕ отбирать — её вызывают правила доступа при любом чтении
-- каталога, и сайт перестал бы показывать программы.

begin;

-- служебные функции-триггеры никому не нужно вызывать напрямую (триггеры продолжают работать)
revoke execute on function
  public.handle_new_user(), public.log_change(), public.limit_reviews(), public.limit_rep_requests(),
  public.limit_saved_matches(), public.mark_rep_programme(), public.protect_institution_columns(), public.throttle_events()
  from public, anon, authenticated;

-- гостю не нужны (правила с is_rep действуют только для вошедших)
revoke execute on function public.admin_stats() from anon;
revoke execute on function public.is_rep(uuid) from anon;

-- фиксируем search_path
alter function public.site_events_owner() set search_path = public;
alter function public.enforce_age_on_profile_update() set search_path = public;
alter function public.min_age_for(text) set search_path = public;
alter function public.enforce_marketing_rules() set search_path = public;
alter function public.survey_attempt_touch() set search_path = public;
alter function public.touch_updated_at() set search_path = public;

-- права, которые API не использует, но лучше убрать (TRUNCATE не проверяется правилами RLS)
revoke truncate, references, trigger on all tables in schema public from anon, authenticated;

commit;

-- После запуска: откройте главную, каталог и страницу вуза; войдите в аккаунт; при возможности зарегистрируйте тестовый.
