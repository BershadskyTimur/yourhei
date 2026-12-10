-- Безопасность YourHEI, находка 5: отзывы (кто автор — не видно гостям; дату ставит база; правки не проходят мимо проверки).
-- НЕ ЗАПУСКАЛОСЬ. Supabase -> SQL Editor -> Run. Можно запускать повторно.
-- Сайт читает у отзывов только rating, relation, body, created_at, поэтому ничего не сломается.

begin;

-- 1. Гость не видит колонку user_id (кто написал отзыв).
revoke select on public.reviews from anon;
grant select (id, institution_id, rating, relation, body, language, status, created_at) on public.reviews to anon;
drop policy if exists "own reviews: read" on public.reviews;
create policy "own reviews: read" on public.reviews for select to authenticated using (auth.uid() = user_id);

-- 2. Сводка оценок работает с правами того, кто спрашивает (закрывает "ERROR" в Supabase Advisors).
alter view public.review_summary set (security_invoker = true);

-- 3. Дату отзыва ставит база; updated_at нужен, чтобы админка не опубликовала изменённый после показа текст.
alter table public.reviews add column if not exists updated_at timestamptz not null default now();

create or replace function public.reviews_server_dates()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if current_user in ('anon', 'authenticated') then
    if tg_op = 'INSERT' then
      new.created_at := now();
    else
      new.created_at := old.created_at;
    end if;
  end if;
  new.updated_at := now();
  return new;
end;
$$;
drop trigger if exists reviews_dates on public.reviews;
create trigger reviews_dates before insert or update on public.reviews
  for each row execute function public.reviews_server_dates();

commit;

-- Проверка (только читает). Все три команды выполнить вместе; ошибок быть не должно.
set role anon;
select id, rating from public.reviews limit 1;
select reviews, rating from public.review_summary limit 1;
reset role;
-- Ожидается false:
select has_column_privilege('anon', 'public.reviews', 'user_id', 'select') as anon_sees_author;
