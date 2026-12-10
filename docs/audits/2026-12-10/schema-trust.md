# Аудит разметки, метаданных, картинок для соцсетей и доверия — 10.12.2026

Это отчёт без правок: код сайта и база не менялись, коммитов нет. Всё, что ниже в блоках кода, — **наброски**, они не запускались.

**Что проверено.** 32 запроса к живому `https://www.yourhei.com`: главная ru и en; страницы вузов (Гарвард ru; TUM, Твенте, Гётеборг, BME Будапешт, Кутаиси en; Твенте de); список вузов США; страны и гид по Германии; направления (Германия ru, бизнес в Нидерландах en); сроки (общая и Нидерланды); блог и две статьи; исследование о стоимости; «О проекте», методика, автор, контакты, приватность, условия; `robots.txt`, переадресации корня, две картинки. Плюс код в рабочей копии (перечитан после изменений подвала и списков вузов) и документация Google и schema.org.

**Метки.** `[КОД]` — хватает того, что уже есть в коде, файлах или базе. `[ВЛАДЕЛЕЦ]` — нужен ваш ответ, решение или действие.

## Коротко

Техническая основа хорошая: ошибок в разметке нет, адреса и языковые ссылки правильные. Главные проблемы — **не в разметке, а в доверии**: на части страниц показано то, что противоречит вашей же методике («ничего не угадываем и не пересчитываем», «у каждой программы указан источник»). Это стоит исправить раньше всего остального.

## Что подошло по сроку (docs/seo/DEFERRED.md)

- **Сегодня, 10.12:** выходит статья о стипендии Банаха и Карте поляка — проверить 200 на ru и en, прогреть `/sitemap/0.xml`, `/ru/blog`, `/en/blog`, отправить адреса в IndexNow (пункт B.6). В рамках этого аудита ничего не отправлялось.
- **Просрочено, отметок о выполнении в PROGRESS.md я не нашёл:** выгрузка «Индексирование → Страницы» (~01.12), повтор «Проверки URL» Гарварда и разбора падения (~01.12), скриншот «Статистика сканирования» (~24.11), карта сайта в Яндекс.Вебмастере.

## Словарик

- **JSON-LD** — невидимый блок на странице, где для поисковика записано: это университет, это статья, вот автор.
- **og:image** — картинка, которую показывают Telegram, WhatsApp, VK, X, когда кто-то отправляет ссылку.
- **canonical** — «главный адрес этой страницы». **hreflang** — «вот та же страница на другом языке».
- **E-E-A-T** — то, по чему Google судит о доверии: опыт, знания, авторитет, надёжность. Не отдельная настройка, а видимые на сайте факты: кто делает, откуда цифры, когда проверены, как исправляют ошибки.

## Что в порядке (не трогать)

- Все блоки JSON-LD на проверенных страницах читаются без ошибок; неподходящих типов нет.
- Canonical у каждой проверенной страницы указывает на неё саму; hreflang: `ru`, `en`, `x-default` (→ en). У немецкой версии Твенте стоит `noindex, follow` и нет hreflang — так и задумано.
- Title, description и og-теги лежат в `<head>`, в том числе для робота Twitter.
- У статей видны автор, даты публикации и обновления, раздел источников с датой проверки.
- У страницы исследования есть дата, метод, ограничения, источники, «как цитировать».
- На страницах вузов есть «Данные проверены …», на страницах сроков — «Данные загружены …», на гидах стран — дата проверки.
- Логотип для разметки квадратный, 180×180 (Google требует не меньше 112×112).

## Список по приоритетам

| № | Приоритет | Что | Кто нужен |
|---|---|---|---|
| 0 | P1 | Программы показаны дважды (Гарвард), числа попадают в разметку | чинится по `data-quality.md` + база |
| 1 | P1 | Предположения сборщика показаны как факты | [ВЛАДЕЛЕЦ] + база |
| 2 | P1 | «Типичная цена» по нескольким программам из десятков (TUM) | [КОД], порог — [ВЛАДЕЛЕЦ] |
| 3 | P1 | Нет источника цен: Швеция и вузы, собранные вручную | [КОД] |
| 4 | P1 | Тексты методики и «О проекте» не совпадают с тем, что делает сайт | [КОД], текст одобрить [ВЛАДЕЛЕЦ] |
| 5 | P2 | Страница методики слишком короткая | [КОД] + ответы [ВЛАДЕЛЕЦ] |
| 6 | P2 | «Проверены» ставится автоматически при загрузке; на части страниц даты нет | [КОД], слово — [ВЛАДЕЛЕЦ] |
| 7 | P2 | Одна картинка-логотип на весь сайт | [КОД] |
| 8 | P2 | Автор, организация, оператор сайта | [КОД] частично, остальное [ВЛАДЕЛЕЦ] |
| 9 | P3 | Dataset: нет настоящего файла CSV и лицензии | [КОД], лицензия [ВЛАДЕЛЕЦ] |
| 10 | P3 | Разметка вуза и город | [КОД] + база |
| 11 | P3 | Хлебные крошки | [КОД] |
| 12 | P3 | WebSite, гиды стран, мелочи в метаданных, кнопка «ошибка» | [КОД] |

---

# P1. Доверие: то, что может увидеть читатель и счесть ошибкой

## 0. Программы показаны дважды

**Что видно** на `https://www.yourhei.com/ru/institutions/us/harvard-university`: «82 программы», при этом названия идут парами — 40 названий повторяются ровно по два раза. В исходном файле `data/generated/scorecard.json` у Гарварда **41** программа. Задвоенное число уходит в описание страницы, таблицу по уровням и разметку FAQ («В нашей базе: 82 программы»).

**Что сделать.** Это ошибка загрузки данных, а не разметки: параллельный аудит `docs/audits/2026-12-10/data-quality.md` (на момент записи — черновик) нашёл причину в `scripts/load-programs.mjs` и оценивает объём лишних строк в десятки тысяч (US, GB, CZ, AU). Чинить по нему. После чистки обновить числа в `src/lib/about/data-sources.ts` («223 095 программ» на странице «О проекте») и медианы в `data/generated/tuition-benchmarks.json`. Пункты 1, 2 и 10 ниже тоже меняют данные — согласовать с тем же отчётом.

## 1. Предположения сборщика опубликованы как факты

**Что видно.**

- `https://www.yourhei.com/en/institutions/hu/budapest-university-of-technology-and-economics` — у программ: `Language of study: English` и `Documents: International passport, School certificate / diploma, Transcript of grades`.
  А в `docs/review/REVIEW.md` про этот вуз записано: «English is assumed…» и «The documents list is a standard guess».
- `https://www.yourhei.com/en/institutions/ge/kutaisi-international-university` — `Bachelor's degree · 4 years`. Заметка сборщика: «Duration 4 years is my assumption».
- Методика (`/ru/methodology`) говорит: «Если источник чего-то не указывает…, поле остаётся пустым, а не угадывается».

Слова о допущениях (язык, срок, список документов, учебный год) есть в заметках примерно у **24 из 49** вручную собранных вузов. Не все обязательно дошли до сайта: часть карточек позже заменена данными из реестров. На двух проверенных живых страницах — дошли.

**Что сделать.** [ВЛАДЕЛЕЦ] выбрать: (а) убрать угаданные значения из базы (рекомендую: пусто лучше, чем неверно — это правило из `DATA_COLLECTION.md`) или (б) проверить каждое по сайту вуза. После решения можно подготовить SQL по списку из `REVIEW.md`; выполняете его вы. Набросок для одного вуза:

```sql
-- BME: список документов был «стандартной догадкой»
update public.programs
   set requirements = requirements || '{"documents": []}'::jsonb
 where institution_id = (select id from public.institutions where country = 'HU'
                          and slug = 'budapest-university-of-technology-and-economics')
   and requirements ->> 'source' is null;   -- только вручную собранные программы
```

Тот же пустой результат нужно внести в исходные файлы черновиков, иначе повторный импорт вернёт догадки.

## 2. «Типичная цена» вуза считается по нескольким программам

**Что видно** на `https://www.yourhei.com/en/institutions/de/technical-university-of-munich`. Из 77 программ: у 66 цены нет, 8 помечены `Free`, у 2 — `€21,450`, у 1 — `€2,000 per semester`. При этом страница пишет:

- в таблице по уровням: `Master's degree | 65 | €21,450` (читается как «все 65 магистратур стоят 21 450 €», а цена известна у двух);
- `The typical tuition here is €21,450 a year… Among the 10% most expensive institutions in the country`;
- `Estimated budget for one year … €33,354`;
- в описании вуза: студенты не из ЕС **платят** с 2024/25, а в FAQ и его разметке: `Free programmes: 8`.

**Что сделать.** [КОД] Показывать «типичную цену», сравнение и бюджет только когда цен достаточно, а в таблице писать, у скольких программ цена известна. [ВЛАДЕЛЕЦ] выбрать порог (в наброске: не меньше 3 программ и половины списка).

`src/lib/seo/tuition-range.ts` (плюс тесты):

```ts
/** Сколько программ имеют платную цену для иностранцев. */
export function priceCoverage(programs: readonly Item[]) {
  return { priced: programs.filter((p) => typicalYearly([p]) !== null).length, total: programs.length };
}
export const enoughPrices = (c: { priced: number; total: number }) => c.priced >= 3 && c.priced / c.total >= 0.5;
```

`src/app/[locale]/institutions/[country]/[slug]/page.tsx`:

```ts
const typical = enoughPrices(priceCoverage(institution.programs)) ? typicalYearly(institution.programs) : null;
// compareWithCountry и yearBudget уже получают typical, поэтому блоки сами скроются
```

`src/lib/seo/institution-faq.ts`, в `LevelRow` и `levelRows` добавить `priced: items.filter((p) => p.free || typicalYearly([p]) !== null).length` (поправить `institution-faq.test.ts`), а в таблице страницы:

```tsx
{r.priced < r.programs && (
  <span className="block text-muted">{t('priceKnown', { known: r.priced, total: r.programs })}</span>
)}
```

Ключ `Institution.priceKnown` («цена известна: {known} из {total}») — во все файлы `messages/`.

**Связанное.** [ВЛАДЕЛЕЦ] Что делать с `Free` из DAAD: в `PROGRESS.md` уже записано, что «0 для всех» у DAAD не учитывает плату в TUM и Баден-Вюртемберге. На странице TUM это осталось. Рекомендую для этих вузов не показывать «бесплатно» иностранцам. Те же неполные цены участвуют в медианах по странам (`data/generated/tuition-benchmarks.json`, значит и на странице исследования) — проверить, нужен ли там такой же порог.

## 3. Нет ссылки на источник цен

**Что видно.**

- `/en/institutions/se/university-of-gothenburg`: цены SEK 97 000 – 634 000 без источника. Две строки `Source:` на странице относятся к визовым деньгам и рейтингам. Причина: скрипт `scripts/scrape-sweden.mjs` записывает ключ `universityadmissions`, а в `src/lib/institutions/sources.ts` такого ключа нет. По той же причине Швеции нет в списке на странице методики.
- `/en/institutions/hu/budapest-university-of-technology-and-economics`: только `Data for the 2026/2027 academic year. How we collect data`. У вручную собранных программ нет ключа источника.
- «О проекте» обещает: «У каждой программы указан источник».

**Что сделать.** [КОД]

а) Одна строка в `src/lib/institutions/sources.ts`:

```ts
universityadmissions: { name: 'University Admissions in Sweden (UHR)', url: 'https://www.universityadmissions.se/', countries: ['SE'] },
```

И тест, чтобы это не повторилось:

```ts
// src/lib/institutions/sources.test.ts
for (const f of readdirSync('data/generated').filter((f) => f.endsWith('.json'))) {
  const key = JSON.parse(readFileSync(`data/generated/${f}`, 'utf8')).sourceKey;
  if (key) expect(SOURCES[key], f).toBeDefined();
}
```

б) Для вручную собранных вузов ссылки уже должны лежать в таблице `sources` (их пишет `src/lib/data/draft.ts`, `entity = 'institution'`; таблица открыта на чтение). Перед правкой проверить это одним запросом. `src/lib/institutions/detail.ts` — добавить в уже существующий `Promise.all`:

```ts
supabase.from('sources').select('url, accessed_at').eq('entity', 'institution').eq('entity_id', id).limit(20)
```

и вывести в подвале карточки: «Источники: kiu.edu.ge (прочитано 06.10.2026)». Это один маленький дополнительный запрос на сборку страницы (раз в сутки).

## 4. Тексты о методе не совпадают с практикой

| Что написано | Как на деле |
|---|---|
| `/ru/methodology`: «Мы ничего не оцениваем, не округляем и не пересчитываем» | Швеция и Австралия: цена за программу делится на число лет (`scrape-sweden.mjs`: `Math.round(total / years)`; сама статья `sweden-tuition.ts`: «мы делим её на длительность»). Германия: семестр × 2. На карточке вуза — медианы, «в 3,5 раза выше», бюджет на год |
| «О проекте»: «у каждой программы указан источник, у каждой страницы — дата проверки» | См. п. 3 и п. 6 |
| Обе страницы: если данных нет, написано «не указано» | На карточках пишется «Уточняется» / `no data` |

**Что сделать.** [КОД], текст одобряет [ВЛАДЕЛЕЦ]. Ключи `Methodology.how1`, `Methodology.intro`, `Pages.about.dataIntro`, `Pages.about.dataCheck` в `messages/*.json`. Черновик для `how1`:

> Названия программ и даты берём из источника без изменений. Цены показываем в валюте источника. Если источник даёт цену за семестр или за всю программу, мы пересчитываем её в цену за год (семестр умножаем на 2; цену программы делим на число лет и округляем). Сравнение с другими вузами страны и бюджет на год — наши расчёты по этим ценам.

---

# P2

## 5. Страница методики

**Что видно** (`/ru/methodology`): нет даты; нет имени ответственного и почты (только ссылка на «Контакты»); не сказано про ИИ (в «О проекте» сказано); нет Wikidata и OpenStreetMap, хотя оттуда список заведений и рейтинги; нет визовых сумм и курсов валют; на русской странице название источника по-английски: `The universities' own websites`.

**Что сделать.** [КОД] в `src/app/[locale]/methodology/page.tsx`, тексты в `messages/*.json`:

1. «Кто отвечает» со ссылкой на `AUTHOR_PATH` и дата обновления страницы.
2. Все источники с лицензиями (в коде уже записаны: CRICOS — CC BY 2.5 AU, Discover Uni — CC BY 4.0, College Scorecard — public domain; Wikidata — CC0, OpenStreetMap — ODbL).
3. «Как считаем»: цена за год, типичная цена (медиана), сравнение со страной, бюджет, перевод валют.
4. «Роль ИИ» — тем же одобренным текстом, что в «О проекте».
5. «Исправления»: почта прямо на странице. Срок ответа — [ВЛАДЕЛЕЦ].
6. Перевод названия «сайты вузов»:

```ts
// sources.ts
tr_university_sites: { name: "The universities' own websites", nameKey: 'ownSites', url: '', countries: ['TR'] },
// methodology/page.tsx
{s.nameKey ? t(s.nameKey) : s.name}
```

## 6. Даты на страницах

**Что видно.**

- «Данные проверены 7 октября 2026 г.» — дата ставится скриптом в момент загрузки (`scripts/load-programs.mjs`: `verified_at: now`). Это дата получения, а не проверка человеком.
- Нет даты на `/ru/study/de`, `/en/study/nl/041-business-and-administration`, `/ru/institutions/us`, `/ru/methodology`; нет даты у блока «Цена по сравнению с другими вузами».

**Что сделать.**

[ВЛАДЕЛЕЦ] Проверяете ли вы загруженные из реестров карточки вручную? Если нет, для них писать «Данные получены из источника {date}»:

```ts
// страница вуза
const fromRegisters = institution.programs.length > 0 && institution.programs.every((p) => p.source && !p.byInstitution);
t(fromRegisters ? 'loaded' : 'checked', { date: dateBeforeStop(checked) })
```

[КОД] Даты, которые уже есть в файлах: направления — `built` из `data/generated/study-combos.json` (2026-11-10), сравнение цен — `generated` из `data/generated/tuition-benchmarks.json` (2026-12-01).

```ts
// src/lib/study/combos.ts
export const COMBOS_BUILT: string = (combosData as unknown as { built: string }).built;
```

## 7. Картинки для соцсетей

**Что видно.** На всех проверенных страницах `og:image` и `twitter:image` — один `https://www.yourhei.com/og.png` (логотип и слово YourHEI), `og:image:alt` — всегда `YourHEI`. В разметке `Article` тоже `"image": ".../og.png"`. Google для картинки статьи и миниатюр советует изображение по теме страницы и **не** логотип.

**Что сделать.** [КОД]

1. `src/lib/seo/metadata.ts`:

```ts
// в SeoInput
image?: { url: string; alt: string };
// в seoMetadata
const image = input.image ?? { url: '/og.png', alt: 'YourHEI' };
openGraph: { ..., images: [{ url: image.url, width: 1200, height: 630, alt: image.alt }] },
twitter: { ..., images: [image.url] },
```

2. Скрипт `scripts/build-og.mjs`, который заранее рисует PNG в `public/og/` (название, страна, пара цифр из файлов данных). Порядок: статьи (не меньше 30 × 2 языка), гиды стран, исследование, затем 230 вузов из рейтингов. Заранее — чтобы сервер Cloudflare не рисовал картинки на каждый запрос и не рос размер Worker.

```js
import { ImageResponse } from 'next/og';   // сначала проверить, что работает из обычного скрипта
const res = new ImageResponse(card(title, subtitle), { width: 1200, height: 630, fonts: [font] });
writeFileSync(`public/og/blog/${slug}-${locale}.png`, Buffer.from(await res.arrayBuffer()));
```

Нужен файл шрифта с кириллицей и свободной лицензией (скачивание — с вашего разрешения). Цвета брать из палитры проекта.

3. Картинка с текстом хороша для мессенджеров, но Google для миниатюр в поиске просит картинки без текста. Фото вузов и стран — отдельное решение [ВЛАДЕЛЕЦ] (нужны права и подписи). Чужие логотипы вузов без разрешения не ставить.

## 8. Автор, организация, оператор

**Что видно.**

- Страница автора: роль, два коротких абзаца, почта, список статей. Нет фото, опыта, внешних профилей. Разметка — `Person` и крошки, без `ProfilePage`.
- `Organization`: есть имя, адрес, логотип, почта, `founder`; нет `description`, даты основания, `sameAs` (ссылок на профили).
- `/ru/privacy` и `/ru/terms`: нигде не названо, кто оператор сайта, и нет почты для связи.

**Что сделать.**

[КОД] `src/lib/seo/structured.ts` — Google поддерживает `ProfilePage` для страниц авторов:

```ts
export function profilePageLd(locale: string, person: ReturnType<typeof personLd>, modified: string) {
  const { '@context': context, ...entity } = person;
  return { '@context': context, '@type': 'ProfilePage', url: `${siteUrl()}/${locale}${AUTHOR_PATH}`,
           inLanguage: locale, dateModified: modified, mainEntity: entity };
}
```

В `organizationLd` добавить то, что уже опубликовано на сайте:

```ts
alternateName: 'yourhei.com',
description,               // первый абзац «О проекте» (из messages)
foundingDate: '2026-10',   // «Сайт работает с октября 2026 года»
```

[ВЛАДЕЛЕЦ] `sameAs`, фото, опыт, оператор — см. вопросы в конце. Ничего из этого я не придумывал и без вас добавлять не нужно.

---

# P3

## 9. Страница исследования: Dataset

**Что видно** (`/en/research/study-and-living-costs`): в `Dataset` есть название, описание, период, страны, автор; нет `license`, `distribution`, `publisher`. CSV вшит в страницу как `data:`-ссылка, отдельного адреса у файла нет. Google использует эту разметку только в Dataset Search (не в обычной выдаче). Мелочь: `headline` статьи отличается от видимого заголовка H1.

**Что сделать.** [КОД] — адрес с точкой не перехватывается `src/proxy.ts`:

```ts
// src/app/research/study-and-living-costs.csv/route.ts
import { studyCostCsv, studyCostRows } from '@/lib/research/study-cost';
export const dynamic = 'force-static';
export function GET() {
  return new Response(studyCostCsv(studyCostRows()), {
    headers: { 'Content-Type': 'text/csv; charset=utf-8',
               'Content-Disposition': 'attachment; filename="yourhei-study-and-living-costs-2026-27.csv"' },
  });
}
// в dataset на странице
distribution: { '@type': 'DataDownload', encodingFormat: 'text/csv', contentUrl: `${siteUrl()}/research/study-and-living-costs.csv` },
publisher: { '@id': organizationId() },
// license: '<адрес лицензии>'  — только после вашего выбора
```

Если будут новые исследования (задача R1 в `MARATHON_PLAN.md`), делать их так же.

## 10. Разметка вуза и город

**Что видно.**

- `/ru/institutions/us/harvard-university`: на странице «Middlesex County, Соединенные Штаты», а в разметке только `addressCountry: "US"` (код намеренно прячет «County»). Гарвард находится в Кембридже, и это значение уже есть в `data/generated/scorecard.json`.
- Гётеборг: видно «Gothenburg Municipality», в разметке «Gothenburg».
- `address`, `url` (сайт вуза), `sameAs` (Wikidata), `foundingDate` — есть. `logo`, улицы и индекса нет (таких данных мы не собирали — не придумывать).

**Что сделать.**

1. [КОД] на странице вуза показывать тот же очищенный город: `[seoCity(city), countryName]`.
2. [ВЛАДЕЛЕЦ] выполнить SQL (его нужно подготовить): для вузов США, где в базе «County/Parish», взять город из `scorecard.json`. Затронуты могут быть 204 вуза, которые были в базе ещё до загрузки этого файла (`existing: true`); точное число не считал.
3. [КОД], на будущее: когда появятся отзывы (сейчас их нет), добавить в `institutionLd` оценку — только настоящую и ту же, что видна на странице:

```ts
...(i.reviews ? { aggregateRating: { '@type': 'AggregateRating', ratingValue: i.reviews.rating,
      reviewCount: i.reviews.count, bestRating: 5, worstRating: 1 } } : {}),
```

Координаты (`geo`) в базе есть, но у части вузов они приблизительные, а видимой пользы в Google нет — не сейчас.

## 11. Хлебные крошки

**Что видно.** `/en/countries/de`: `YourHEI > Germany` — пропущен уровень «Study destinations». `/ru/institutions/us`: в крошках «Соединенные Штаты», в заголовке «США». Видимых крошек на страницах нет (это задача I6 в `MARATHON_PLAN.md` — делать вместе). Google показывает крошки только на компьютерах.

**Что сделать.** [КОД]

```ts
// countries/[country]/page.tsx
breadcrumbList(locale, [{ name: 'YourHEI', path: '' }, { name: t('listTitle'), path: '/countries' },
                        { name, path: `/countries/${country.toLowerCase()}` }])
// institutions/[country]/list.tsx — имя страны в крошке
{ name: countryLabel(locale, cc, name), path: listPath(cc, 1) }
```

## 12. Мелочи [КОД]

1. **WebSite** (главные ru/en): `url` — `/ru` или `/en`. Google берёт название сайта только для корня домена (корень у нас переадресует на `/en`). В `websiteLd`: `'@id': base + '/#website'`, `url: base + '/'`, `alternateName: 'yourhei.com'`.
2. **Гиды стран** — только крошки. Можно добавить `WebPage` с датой проверки; автора проверки (`reviewedBy`) — только если вы эти страницы действительно проверяли:

```ts
{ '@context': 'https://schema.org', '@type': 'WebPage', name: title, url, inLanguage: locale,
  lastReviewed: GUIDE_ACCESSED, dateModified: GUIDE_ACCESSED, publisher: { '@id': organizationId() } }
```

3. `og:locale` сейчас `ru` / `en`; стандарт — `ru_RU`, `en_US`.
4. Для индексируемых страниц добавить `robots: { 'max-image-preview': 'large' }` — имеет смысл после п. 7 (поправить тест `metadata.test.ts`).
5. Описания обрываются на «…»: `/en/countries/de` (ключ `Seo.countryDescription`), русская статья о стоимости в Швеции.
6. Даты статей в разметке без часового пояса (`2026-10-27`). Google советует `2026-10-27T00:00:00+00:00`.
7. Кнопка «Сообщить об ошибке» есть только у вузов. Компонент `ReportError` сам берёт адрес страницы — поставить его на сроки, гиды стран, статьи и исследование.

---

## Что делать не надо

- **FAQ-разметка:** Google с 7 мая 2026 не показывает FAQ в выдаче. Она не вредит — оставить, но не тратить на неё время. Видимые вопросы и ответы полезны людям.
- **Course / Event** для программ и сроков: карусель курсов требует настоящих курсов с отдельной страницей на каждый, срок подачи — не «событие».
- **SearchAction** (поиск по сайту прямо в выдаче) Google отключил в конце 2024. Блок безвреден.
- Не добавлять в разметку то, чего нет на странице: оценки без отзывов, адреса, профили.

## Вопросы к вам [ВЛАДЕЛЕЦ]

1. Угаданные значения (п. 1): убрать из базы или проверить вручную?
2. Порог для «типичной цены» (п. 2): 3 программы и половина списка — подходит? Убрать «бесплатно» у TUM и вузов Баден-Вюртемберга для иностранцев?
3. Смотрите ли вы глазами данные, загруженные из реестров? Как часто их обновляете?
4. За сколько дней вы обычно исправляете подтверждённую ошибку? (Сейчас написано просто «быстро».)
5. Кто по закону оператор сайта (вы как частное лицо, ИП, компания) и из какой страны? Это нужно для политики конфиденциальности и условий; лучше показать юристу, там же фраза «можем использовать собранные данные по своему усмотрению».
6. Есть ли у YourHEI или у вас публичные профили, на которые вы **хотите** ссылаться? (Без вашего согласия ничего не связываю.)
7. Хотите ли фото на странице автора? Какой у вас личный опыт по теме (учёба или поступление за границу, образование, работа)? Только то, что правда.
8. Статьи блога пишутся с помощью ИИ? Если да, это стоит честно написать рядом с тем, кто и что проверил.
9. Под какой лицензией отдавать таблицу исследования (например, CC BY 4.0)? Учтите, что часть данных пришла из источников со своими лицензиями.

## Как проверить после правок

1. `npm test`, `npm run lint`, `npm run build`; после выкладки `node scripts/seo-qa.mjs`.
2. Открыть исходный код страницы и найти `application/ld+json`.
3. Отправить ссылку себе в Telegram и посмотреть картинку (после смены картинки Telegram может ещё держать старую).
4. По желанию: Google «Rich Results Test» — вставляете адрес сами.
5. Выкладывать пачкой: каждая выкладка сбрасывает кэш страниц и нагружает базу.

## Чего этот аудит не проверял

Базу данных напрямую (запросов не было), Search Console, скорость, карту сайта, 14 остальных языков (кроме одной немецкой страницы), внешние валидаторы разметки (выводы сделаны по правилам schema.org и Google).

## Источники правил

- [Изменения в документации Google](https://developers.google.com/search/updates) (FAQ, Course info, Dataset, миниатюры)
- [Article](https://developers.google.com/search/docs/appearance/structured-data/article), [Organization](https://developers.google.com/search/docs/appearance/structured-data/organization), [ProfilePage](https://developers.google.com/search/docs/appearance/structured-data/profile-page), [Dataset](https://developers.google.com/search/docs/appearance/structured-data/dataset), [Breadcrumb](https://developers.google.com/search/docs/appearance/structured-data/breadcrumb), [Course](https://developers.google.com/search/docs/appearance/structured-data/course)
- [Названия сайтов](https://developers.google.com/search/docs/appearance/site-names), [Картинки и миниатюры](https://developers.google.com/search/docs/appearance/google-images)
- [schema.org: CollegeOrUniversity](https://schema.org/CollegeOrUniversity)
