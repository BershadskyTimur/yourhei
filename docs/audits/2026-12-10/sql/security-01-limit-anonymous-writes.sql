-- Безопасность YourHEI, находки 1 и 2: посторонний не может заполнить базу и подсунуть вам чужую ссылку.
-- НЕ ЗАПУСКАЛОСЬ. Запускать в Supabase -> SQL Editor -> вставить весь файл -> Run. Можно запускать повторно.
-- Перед запуском ничего в коде менять не нужно: сайт пишет в журнал посещений те же колонки, что перечислены ниже.
-- Если когда-нибудь в журнал добавится новая колонка, ей нужно дать право insert так же, как здесь.

begin;

-- 1. Браузер больше не может сам задавать время события (колонка "at"): право на вставку дано по колонкам.
revoke insert, update, delete, truncate on public.site_events from anon, authenticated;
grant insert (event, meta, path, locale, country, device, referrer, session, region, city, timezone, asn, as_org,
              postal, lat, lon, ip, user_agent, browser, os, lang, screen)
  on public.site_events to anon, authenticated;

-- 2. Время всегда ставит база; не больше 300 строк в минуту; журнал не может занять больше 40 МБ
--    (сейчас он меньше 1 МБ). Когда предел достигнут, новые строки молча пропускаются, сайт работает дальше.
create or replace function public.throttle_events()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  new.at := now();
  if pg_total_relation_size('public.site_events') > 40 * 1024 * 1024 then
    return null;
  end if;
  if (select count(*) from (select 1 from public.site_events where at > now() - interval '1 minute' limit 300) x) >= 300 then
    raise exception 'too many events' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

-- 3. Сообщения об ошибках: не больше 300 в сутки, таблица не больше 10 МБ, адрес страницы только внутренний
--    ("//чужой-сайт" не принимается). Работает для обеих функций отправки (submit_error_report и submit_report).
--    Обратная сторона: если кто-то нарочно выберет суточный предел, настоящие жалобы не примутся до завтра.
create or replace function public.cap_error_reports()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.path !~ '^/' or new.path ~ '^/[/\\]' or new.path ~ '[[:space:][:cntrl:]]' then
    raise exception 'bad path' using errcode = '22023';
  end if;
  if (select count(*) from public.error_reports where created_at > now() - interval '1 day') >= 300
     or pg_total_relation_size('public.error_reports') > 10 * 1024 * 1024 then
    raise exception 'too many reports' using errcode = '54000';
  end if;
  return new;
end;
$$;
revoke all on function public.cap_error_reports() from public, anon, authenticated;
drop trigger if exists error_reports_cap on public.error_reports;
create trigger error_reports_cap before insert on public.error_reports
  for each row execute function public.cap_error_reports();

commit;

-- Проверка (только читает). Ожидается: false, true.
select has_column_privilege('anon', 'public.site_events', 'at', 'insert')   as anon_may_set_time,
       has_column_privilege('anon', 'public.site_events', 'path', 'insert') as anon_may_set_path;

-- После запуска откройте сайт, полистайте 2-3 страницы и убедитесь в админке (Люди -> Посетители), что визит появился.
--
-- Если когда-нибудь журнал дойдёт до 40 МБ и перестанет пополняться, выполните ПО ОДНОЙ команде:
--   delete from public.site_events where at < now() - interval '90 days';
--   vacuum full public.site_events;
