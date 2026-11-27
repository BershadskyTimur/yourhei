import type { Article } from '@/lib/blog/types';

// The prices are the ones YourHEI holds from the US College Scorecard (data/generated/scorecard.json): the published yearly tuition and
// fees for 2025/2026. For a public institution it is the price for students from outside the state (TUITIONFEE_OUT), which
// international students pay; for a private one it is one price for everybody. Counted in the database on 26.11.2026 over the
// institutions with at least 20 bachelor's programmes (so that two-year colleges are left out); "large" means more than 10 000
// undergraduates. Online-only campuses are left out of the lists. "In a world ranking" means the database holds a QS or ARWU world
// position for the university.
export const usPublicUniversities: Article = {
  slug: 'affordable-public-universities-usa-international-students',
  published: '2026-12-28',
  updated: '2026-12-28',
  ru: {
    title: 'Недорогие государственные университеты США для иностранцев',
    seoTitle: 'Недорогие университеты США для иностранцев, 2025/26',
    description: 'Где в США учиться дешевле: цены государственных университетов для иностранцев, вузы из мировых рейтингов дешевле 30 000 $ в год по данным College Scorecard.',
    blocks: [
      { t: 'p', text: 'Государственный университет в США обходится иностранцу заметно дешевле частного. Типичная цена года в государственном вузе — около **20 700 $**, в частном — около **38 400 $** (опубликованные цены 2025/26 по 521 государственному и 851 частному вузу с бакалавриатом). Для сравнения, год в [Гарварде](/institutions/us/harvard-university) стоит 61 676 $. Ниже вузы из мировых рейтингов и крупные университеты с самой низкой ценой.' },
      { t: 'h2', id: 'why', text: 'Почему иностранец платит больше местных' },
      { t: 'p', text: 'У государственного вуза две цены: для жителей своего штата и для всех остальных. Иностранный студент платит вторую, более высокую. Все цены в статье — именно она. У частных вузов цена одна для всех.' },
      { t: 'h2', id: 'ranked', text: 'Вузы из мировых рейтингов дешевле 31 000 $' },
      { t: 'p', text: 'Государственные университеты, у которых в нашей базе есть место в мировом рейтинге QS или ARWU, от меньшей цены к большей:' },
      {
        t: 'ol',
        items: [
          '[Университет Южной Флориды](/institutions/us/university-of-south-florida): **17 324 $**',
          '[Университет штата Флорида](/institutions/us/florida-state-university): **18 786 $**',
          '[Международный университет Флориды](/institutions/us/florida-international-university): **18 964 $**',
          '[Аляскинский университет в Фэрбенксе](/institutions/us/university-of-alaska-fairbanks): **22 320 $**',
          '[Университет Центральной Флориды](/institutions/us/university-of-central-florida): **22 467 $**',
          '[Флоридский университет](/institutions/us/university-of-florida): **28 659 $**',
          '[Университет штата Айова](/institutions/us/iowa-state-university): **28 881 $**',
          '[Иллинойсский университет в Чикаго](/institutions/us/university-of-illinois-chicago): **29 884 $**',
          '[Университет штата Вашингтон](/institutions/us/washington-state-university): **29 950 $**',
          '[Канзасский университет](/institutions/us/university-of-kansas): **30 432 $**',
        ],
      },
      { t: 'p', text: 'Четыре вуза из первой пятёрки — во Флориде. Самые известные государственные университеты дороже: [Иллинойсский университет в Урбана-Шампейне](/institutions/us/university-of-illinois-urbana-champaign) — 35 124 $, [Университет Северной Каролины в Чапел-Хилле](/institutions/us/university-of-north-carolina-at-chapel-hill) — 41 203 $, [Висконсинский университет в Мадисоне](/institutions/us/university-of-wisconsin-madison) — 42 103 $, [Техасский университет в Остине](/institutions/us/university-of-texas-at-austin) — 44 908 $.' },
      { t: 'h2', id: 'large', text: 'Крупные университеты дешевле 16 000 $' },
      { t: 'p', text: 'Среди 188 крупных государственных вузов (больше 10 000 студентов бакалавриата) типичная цена — около 28 400 $. Самые дешёвые из них (без онлайн-кампусов):' },
      {
        t: 'ul',
        items: [
          '[Университет Южного Миссисипи](/institutions/us/university-of-southern-mississippi): 11 998 $',
          '[Университет Северного Иллинойса](/institutions/us/northern-illinois-university): 13 248 $',
          '[Колледж Джорджии Гвиннетт](/institutions/us/georgia-gwinnett-college): 13 844 $',
          '[Университет штата Восточный Теннесси](/institutions/us/east-tennessee-state-university): 14 522 $',
          '[Центральный мичиганский университет](/institutions/us/central-michigan-university): 14 760 $',
          '[Городской колледж Нью-Йорка (CUNY)](/institutions/us/cuny-city-college): 15 290 $',
          '[Колледж Хантера (CUNY)](/institutions/us/cuny-hunter-college): 15 332 $',
          '[Университет Мемфиса](/institutions/us/university-of-memphis): 15 384 $',
          '[Бруклинский колледж (CUNY)](/institutions/us/cuny-brooklyn-college): 15 402 $',
        ],
      },
      { t: 'p', text: 'Всего в нашей базе 242 государственных вуза с бакалавриатом, где год стоит меньше 20 000 $.' },
      { t: 'cta', href: '/institutions/us', text: 'Все вузы США' },
      { t: 'cta', href: '/study/us', text: 'Учёба в США: направления' },
      { t: 'h2', id: 'not-included', text: 'Что не входит в цену' },
      {
        t: 'ul',
        items: [
          '**Жильё и питание.** Полную стоимость года (cost of attendance) вуз публикует на своём сайте.',
          '**Сборы для иностранцев.** Некоторые вузы берут с иностранных студентов дополнительный сбор: смотрите страницу для international students на сайте вуза.',
          '**Деньги для визы.** Для студенческой визы F-1 вуз выдаёт форму I-20, а для неё нужно подтвердить деньги на первый год учёбы и жизни.',
        ],
      },
      { t: 'h2', id: 'apply', text: 'Как подать заявку' },
      { t: 'p', text: 'Многие государственные университеты принимают заявки через Common App: [Common App: как подать заявку в вузы США](/blog/common-app-how-to-apply-us-universities). Сравнить с частными вузами: [Сколько стоит обучение в Гарварде и Лиге плюща](/blog/harvard-ivy-league-tuition-cost). Стипендия на магистратуру: [Fulbright](/blog/fulbright-foreign-student-program-how-to-apply).' },
      { t: 'h2', id: 'sources', text: 'Источники' },
      { t: 'p', text: 'Цены: [College Scorecard, Министерство образования США](https://collegescorecard.ed.gov/data/), опубликованная плата за обучение и сборы на 2025/26 учебный год. Данные базы YourHEI на 26 ноября 2026 г. Перед подачей сверяйте цену на сайте вуза.' },
    ],
  },
  en: {
    title: 'Affordable public universities in the US for international students',
    seoTitle: 'Affordable US universities for international students',
    description: 'Where study in the US costs less: public university prices for international students, ranked universities under $30,000 a year, from College Scorecard data.',
    blocks: [
      { t: 'p', text: 'A public university in the US costs an international student much less than a private one. The typical price of a year is about **$20,700** at a public institution and about **$38,400** at a private one (published prices for 2025/26 at 521 public and 851 private institutions with bachelor\'s programmes). For comparison, a year at [Harvard](/institutions/us/harvard-university) costs $61,676. Below are ranked universities and large universities with the lowest prices.' },
      { t: 'h2', id: 'why', text: 'Why an international student pays more than a local one' },
      { t: 'p', text: 'A public university has two prices: one for residents of its state and one for everybody else. An international student pays the second, higher one. All prices in this article are that one. A private university has one price for everybody.' },
      { t: 'h2', id: 'ranked', text: 'Ranked universities under $31,000' },
      { t: 'p', text: 'Public universities that have a QS or ARWU world position in our database, lowest price first:' },
      {
        t: 'ol',
        items: [
          '[University of South Florida](/institutions/us/university-of-south-florida): **$17,324**',
          '[Florida State University](/institutions/us/florida-state-university): **$18,786**',
          '[Florida International University](/institutions/us/florida-international-university): **$18,964**',
          '[University of Alaska Fairbanks](/institutions/us/university-of-alaska-fairbanks): **$22,320**',
          '[University of Central Florida](/institutions/us/university-of-central-florida): **$22,467**',
          '[University of Florida](/institutions/us/university-of-florida): **$28,659**',
          '[Iowa State University](/institutions/us/iowa-state-university): **$28,881**',
          '[University of Illinois Chicago](/institutions/us/university-of-illinois-chicago): **$29,884**',
          '[Washington State University](/institutions/us/washington-state-university): **$29,950**',
          '[University of Kansas](/institutions/us/university-of-kansas): **$30,432**',
        ],
      },
      { t: 'p', text: 'Four of the first five are in Florida. The best-known public universities cost more: [University of Illinois Urbana-Champaign](/institutions/us/university-of-illinois-urbana-champaign) $35,124, [University of North Carolina at Chapel Hill](/institutions/us/university-of-north-carolina-at-chapel-hill) $41,203, [University of Wisconsin–Madison](/institutions/us/university-of-wisconsin-madison) $42,103, [University of Texas at Austin](/institutions/us/university-of-texas-at-austin) $44,908.' },
      { t: 'h2', id: 'large', text: 'Large universities under $16,000' },
      { t: 'p', text: 'Among 188 large public institutions (more than 10,000 undergraduates) the typical price is about $28,400. The cheapest of them (online campuses left out):' },
      {
        t: 'ul',
        items: [
          '[University of Southern Mississippi](/institutions/us/university-of-southern-mississippi): $11,998',
          '[Northern Illinois University](/institutions/us/northern-illinois-university): $13,248',
          '[Georgia Gwinnett College](/institutions/us/georgia-gwinnett-college): $13,844',
          '[East Tennessee State University](/institutions/us/east-tennessee-state-university): $14,522',
          '[Central Michigan University](/institutions/us/central-michigan-university): $14,760',
          '[CUNY City College](/institutions/us/cuny-city-college): $15,290',
          '[CUNY Hunter College](/institutions/us/cuny-hunter-college): $15,332',
          '[University of Memphis](/institutions/us/university-of-memphis): $15,384',
          '[CUNY Brooklyn College](/institutions/us/cuny-brooklyn-college): $15,402',
        ],
      },
      { t: 'p', text: 'In total our database holds 242 public institutions with bachelor\'s programmes where a year costs less than $20,000.' },
      { t: 'cta', href: '/institutions/us', text: 'All institutions in the US' },
      { t: 'cta', href: '/study/us', text: 'Study in the US: fields' },
      { t: 'h2', id: 'not-included', text: 'What the price does not include' },
      {
        t: 'ul',
        items: [
          '**Housing and food.** The university publishes the full cost of a year (cost of attendance) on its website.',
          '**Fees for international students.** Some universities charge international students an extra fee: see the page for international students on the university website.',
          '**Money for the visa.** For an F-1 student visa the university issues Form I-20, and for it you must prove money for the first year of study and living.',
        ],
      },
      { t: 'h2', id: 'apply', text: 'How to apply' },
      { t: 'p', text: 'Many public universities take applications through the Common App: [Common App: how to apply to US universities](/blog/common-app-how-to-apply-us-universities). Compare with private universities: [What Harvard and the Ivy League cost](/blog/harvard-ivy-league-tuition-cost). A scholarship for a master\'s: [Fulbright](/blog/fulbright-foreign-student-program-how-to-apply).' },
      { t: 'h2', id: 'sources', text: 'Sources' },
      { t: 'p', text: 'Prices: [College Scorecard, US Department of Education](https://collegescorecard.ed.gov/data/), published tuition and fees for the academic year 2025/26. YourHEI database as of 26 November 2026. Before you apply, check the price on the university website.' },
    ],
  },
};
