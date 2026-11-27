import type { Article } from '@/lib/blog/types';

// The counts are taken in the YourHEI database on 26.11.2026 from the programmes loaded from Study in Czechia (data/generated/studyin-cz.json):
// published programmes whose language of instruction includes English, 1 955 at 43 institutions (379 bachelor's, 657 master's,
// 919 doctoral). Prices are those the database holds for students from abroad in the currency of the institution; the database has
// a price for only part of the English programmes, so the article gives examples of institutions, not a national median.
// The rule on free study in Czech and the range of fees are those of studyin.cz, checked on 26.11.2026.
export const czechiaEnglishProgrammes: Article = {
  slug: 'czechia-english-taught-programmes-tuition',
  published: '2026-12-24',
  updated: '2026-12-24',
  ru: {
    title: 'Учёба в Чехии на английском: вузы, программы и цены',
    seoTitle: 'Учёба в Чехии на английском: вузы и цены',
    description: 'Где в Чехии учиться на английском и сколько это стоит: 1 955 программ в 43 вузах, крупнейшие вузы и примеры цен. На чешском в государственных вузах бесплатно.',
    blocks: [
      { t: 'p', text: 'В государственных вузах Чехии учёба на чешском языке бесплатна для граждан любой страны. За программы на английском вузы вправе брать плату: по данным Study in Czechia, от **0 до 22 350 долларов в год**. В нашей базе **1 955 программ на английском в 43 чешских вузах**. Ниже — где их больше всего, по каким направлениям и примеры цен.' },
      { t: 'h2', id: 'levels', text: 'Сколько программ на английском' },
      {
        t: 'ul',
        items: [
          '**Бакалавриат:** 379 программ.',
          '**Магистратура:** 657 программ.',
          '**Докторантура:** 919 программ. Почти половина англоязычных программ Чехии — докторские.',
        ],
      },
      { t: 'h2', id: 'universities', text: 'Вузы с наибольшим числом программ' },
      {
        t: 'ul',
        items: [
          '[Карлов университет](/institutions/cz/charles-university), Прага: 333 программы (47 бакалаврских, 115 магистерских)',
          '[Масариков университет](/institutions/cz/masaryk-university), Брно: 244 (26 и 72)',
          '[Чешский университет естественных наук](/institutions/cz/czech-university-of-life-sciences-prague), Прага: 145 (30 и 56)',
          '[Университет Палацкого](/institutions/cz/palacky-university-olomouc), Оломоуц: 126 (19 и 26)',
          '[Брненский технический университет](/institutions/cz/brno-university-of-technology): 112 (14 и 42)',
          '[Технический университет Остравы (VŠB)](/institutions/cz/vsb-technical-university-of-ostrava): 111 (32 и 41)',
          '[Чешский технический университет в Праге](/institutions/cz/czech-technical-university-in-prague): 107 (16 и 44)',
          '[Химико-технологический университет в Праге](/institutions/cz/university-of-chemistry-and-technology-prague): 78 (12 и 24)',
        ],
      },
      { t: 'h2', id: 'fields', text: 'По направлениям' },
      { t: 'p', text: 'Больше всего программ на английском по естественным наукам (426) и инженерному делу (382). Дальше идут искусство и гуманитарные науки (247), социальные науки (208), бизнес и право (181), здравоохранение (140), сельское хозяйство и ветеринария (118), информационные технологии (103).' },
      { t: 'cta', href: '/institutions/cz', text: 'Все вузы Чехии' },
      { t: 'cta', href: '/study/cz', text: 'Учёба в Чехии: направления' },
      { t: 'h2', id: 'prices', text: 'Сколько стоит: примеры' },
      { t: 'p', text: 'Плату назначает каждый вуз сам, поэтому общей цены по стране нет. Цены за год из нашей базы для вузов, у которых их указано много:' },
      {
        t: 'ul',
        items: [
          '[Университет Градец-Кралове](/institutions/cz/university-of-hradec-kralove): бакалавриат обычно 3 600 евро, магистратура 3 000 евро.',
          '[Университет Менделя в Брно](/institutions/cz/mendel-university-in-brno): магистратура от 2 000 до 3 000 евро.',
          '[Университет Томаша Бати в Злине](/institutions/cz/tomas-bata-university-in-zlin-cz): бакалавриат от 54 000 до 60 000 крон, магистратура от 54 000 до 67 500 крон.',
          '[Пражский экономический университет (VŠE)](/institutions/cz/prague-university-of-economics-and-business): бакалавриат и магистратура 6 000 евро.',
          '[Академия искусств, архитектуры и дизайна в Праге (UMPRUM)](/institutions/cz/academy-of-arts-architecture-and-design-in-prague): магистратура 89 000 крон.',
          'Частные вузы назначают цену свободно: в [European Research University](/institutions/cz/european-research-university) от 3 490 до 3 990 евро, в [AMBIS](/institutions/cz/ambis-university) около 3 900 евро.',
        ],
      },
      { t: 'note', text: 'В нашей базе цена есть лишь у части англоязычных программ. Если на странице программы цены нет, смотрите её на сайте вуза: там же указаны скидки и стипендии.' },
      { t: 'h2', id: 'czech', text: 'Как учиться бесплатно' },
      { t: 'p', text: 'Бесплатный путь — программа на чешском. Для неё нужно знать чешский на уровне, который требует вуз; многие иностранцы учат язык на подготовительном курсе. Подробнее: [Бесплатно ли учиться в Германии, Чехии и Финляндии](/blog/free-tuition-germany-czechia-finland).' },
      { t: 'h2', id: 'next', text: 'Что дальше' },
      {
        t: 'ol',
        items: [
          'Выберите 2–3 программы в [каталоге](/catalog) и проверьте цену и срок на странице каждой.',
          'Узнайте, как подавать: [Как поступить в университет Чехии](/blog/czechia-how-to-apply-universities).',
          'Начните признание аттестата или диплома заранее: [Нострификация в Чехии](/blog/czechia-nostrification-recognition-of-certificate-and-diploma).',
          'Сверьтесь со [сроками подачи в Чехии](/deadlines/cz).',
        ],
      },
      { t: 'h2', id: 'sources', text: 'Источники' },
      { t: 'p', text: 'Правила платы: [Study in Czechia, плата за обучение](https://studyin.cz/plan-your-studies/tuition-fees), проверено 26 ноября 2026 г. Программы и цены: данные базы YourHEI на 26 ноября 2026 г., собранные со Study in Czechia и сайтов вузов. Перед подачей сверяйте цену на странице программы.' },
    ],
  },
  en: {
    title: 'Studying in Czechia in English: universities, programmes, fees',
    seoTitle: 'English-taught programmes in Czechia: universities, fees',
    description: 'Where to study in English in Czechia and what it costs: 1,955 programmes at 43 institutions, the largest universities and example fees. Study in Czech is free.',
    blocks: [
      { t: 'p', text: 'At Czech public universities, study in Czech is free for citizens of any country. For programmes in English universities may charge a fee: according to Study in Czechia, **from 0 to 22,350 US dollars a year**. Our database holds **1,955 programmes in English at 43 Czech institutions**. Below is where most of them are, in which fields, and example fees.' },
      { t: 'h2', id: 'levels', text: 'How many programmes in English' },
      {
        t: 'ul',
        items: [
          '**Bachelor\'s:** 379 programmes.',
          '**Master\'s:** 657 programmes.',
          '**Doctoral:** 919 programmes. Almost half of the English-taught programmes in Czechia are doctoral.',
        ],
      },
      { t: 'h2', id: 'universities', text: 'Universities with the most programmes' },
      {
        t: 'ul',
        items: [
          '[Charles University](/institutions/cz/charles-university), Prague: 333 programmes (47 bachelor\'s, 115 master\'s)',
          '[Masaryk University](/institutions/cz/masaryk-university), Brno: 244 (26 and 72)',
          '[Czech University of Life Sciences Prague](/institutions/cz/czech-university-of-life-sciences-prague): 145 (30 and 56)',
          '[Palacký University Olomouc](/institutions/cz/palacky-university-olomouc): 126 (19 and 26)',
          '[Brno University of Technology](/institutions/cz/brno-university-of-technology): 112 (14 and 42)',
          '[VŠB – Technical University of Ostrava](/institutions/cz/vsb-technical-university-of-ostrava): 111 (32 and 41)',
          '[Czech Technical University in Prague](/institutions/cz/czech-technical-university-in-prague): 107 (16 and 44)',
          '[University of Chemistry and Technology Prague](/institutions/cz/university-of-chemistry-and-technology-prague): 78 (12 and 24)',
        ],
      },
      { t: 'h2', id: 'fields', text: 'By field' },
      { t: 'p', text: 'Most programmes in English are in natural sciences (426) and engineering (382). Then come arts and humanities (247), social sciences (208), business and law (181), health (140), agriculture and veterinary science (118) and information technology (103).' },
      { t: 'cta', href: '/institutions/cz', text: 'All institutions in Czechia' },
      { t: 'cta', href: '/study/cz', text: 'Study in Czechia: fields' },
      { t: 'h2', id: 'prices', text: 'What it costs: examples' },
      { t: 'p', text: 'Each university sets its own fee, so there is no national price. Yearly prices from our database for institutions that state many of them:' },
      {
        t: 'ul',
        items: [
          '[University of Hradec Králové](/institutions/cz/university-of-hradec-kralove): bachelor\'s usually EUR 3,600, master\'s EUR 3,000.',
          '[Mendel University in Brno](/institutions/cz/mendel-university-in-brno): master\'s EUR 2,000 to 3,000.',
          '[Tomas Bata University in Zlín](/institutions/cz/tomas-bata-university-in-zlin-cz): bachelor\'s CZK 54,000 to 60,000, master\'s CZK 54,000 to 67,500.',
          '[Prague University of Economics and Business](/institutions/cz/prague-university-of-economics-and-business): bachelor\'s and master\'s EUR 6,000.',
          '[Academy of Arts, Architecture and Design in Prague (UMPRUM)](/institutions/cz/academy-of-arts-architecture-and-design-in-prague): master\'s CZK 89,000.',
          'Private institutions set their prices freely: EUR 3,490 to 3,990 at [European Research University](/institutions/cz/european-research-university), about EUR 3,900 at [AMBIS](/institutions/cz/ambis-university).',
        ],
      },
      { t: 'note', text: 'Our database has a price for only part of the English-taught programmes. If a programme page shows no price, look it up on the university website, where discounts and scholarships are also listed.' },
      { t: 'h2', id: 'czech', text: 'How to study for free' },
      { t: 'p', text: 'The free route is a programme in Czech. For it you need Czech at the level the university asks for; many international students learn it on a preparatory course. More: [Is study free in Germany, Czechia and Finland](/blog/free-tuition-germany-czechia-finland).' },
      { t: 'h2', id: 'next', text: 'Next steps' },
      {
        t: 'ol',
        items: [
          'Pick 2–3 programmes in the [catalogue](/catalog) and check the price and deadline on the page of each.',
          'Learn how to apply: [How to apply to a Czech university](/blog/czechia-how-to-apply-universities).',
          'Start the recognition of your certificate or diploma early: [Nostrification in Czechia](/blog/czechia-nostrification-recognition-of-certificate-and-diploma).',
          'Check the [application deadlines in Czechia](/deadlines/cz).',
        ],
      },
      { t: 'h2', id: 'sources', text: 'Sources' },
      { t: 'p', text: 'Fee rules: [Study in Czechia, tuition fees](https://studyin.cz/plan-your-studies/tuition-fees), checked on 26 November 2026. Programmes and prices: YourHEI database as of 26 November 2026, collected from Study in Czechia and university websites. Before you apply, check the price on the programme page.' },
    ],
  },
};
