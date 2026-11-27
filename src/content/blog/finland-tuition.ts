import type { Article } from '@/lib/blog/types';

// The figures are counted in the YourHEI database on 26.11.2026 from the programmes loaded from Studyinfo (data/generated/finland.json):
// 29 institutions (13 universities, 16 universities of applied sciences), 1 053 programmes taught in English, prices for students
// from outside the EU/EEA for 2027/2028. The median and the range that holds 80 % of the prices (10th to 90th percentile) are taken
// over the programmes with a price above zero; the medians by field are those of master's programmes whose field (ISCED-F broad
// field) is known. All 139 doctoral programmes have the price 0. The deadlines are those of the deadline calendar.
export const finlandTuition: Article = {
  slug: 'finland-tuition-fees-international-students',
  published: '2026-12-14',
  updated: '2026-12-14',
  ru: {
    title: 'Сколько стоит обучение в Финляндии для иностранцев',
    seoTitle: 'Стоимость обучения в Финляндии для иностранцев, 2027/28',
    description: 'Сколько стоит год учёбы в Финляндии для студентов не из ЕС: цены бакалавриата и магистратуры, по направлениям и вузам на 2027/28 по данным Studyinfo.',
    blocks: [
      { t: 'p', text: 'Год бакалавриата на английском в Финляндии стоит студенту не из ЕС около **10 000 евро**, год магистратуры — около **12 000 евро**. Это типичные цены (медианы) по 852 платным программам 29 финских вузов на 2027/28 учебный год. Докторантура бесплатна, а обучение на финском и шведском бесплатно для всех. Ниже цены по уровням, типам вузов, направлениям и вузам.' },
      { t: 'h2', id: 'levels', text: 'Цены по уровням' },
      {
        t: 'ul',
        items: [
          '**Бакалавриат:** около 10 000 евро в год. 80 % программ стоят от 9 500 до 12 000 евро (263 платные программы).',
          '**Магистратура:** около 12 000 евро в год. 80 % программ стоят от 10 000 до 18 000 евро (589 платных программ).',
          '**Докторантура:** бесплатно. У всех 139 докторских программ в нашей базе цена 0.',
          'У 41 программы бакалавриата и магистратуры в базе тоже указана цена 0. Перед подачей проверьте условия на странице такой программы.',
        ],
      },
      { t: 'h2', id: 'types', text: 'Университеты и университеты прикладных наук' },
      { t: 'p', text: 'В Финляндии два типа вузов. **Университеты** ведут научную подготовку, **университеты прикладных наук** (ammattikorkeakoulu) — практическую. Вторые дешевле: типичная цена года у них около **11 000 евро** (360 платных программ, 16 вузов), у университетов — около **13 500 евро** (492 программы, 13 вузов). Бакалавриат на английском в основном в университетах прикладных наук: там примерно пять программ из шести.' },
      { t: 'h2', id: 'fields', text: 'Цены по направлениям (магистратура)' },
      { t: 'p', text: 'Типичная цена года, от меньшей к большей:' },
      {
        t: 'ul',
        items: [
          '**Образование:** около 11 000 евро (12 программ)',
          '**Бизнес, управление и право:** около 12 000 евро (114 программ)',
          '**Информационные технологии:** около 12 000 евро (88 программ)',
          '**Социальные науки и журналистика:** около 12 000 евро (33 программы)',
          '**Здравоохранение:** около 12 000 евро (25 программ)',
          '**Инженерное дело:** около 12 500 евро (139 программ)',
          '**Естественные науки и математика:** около 14 500 евро (74 программы)',
          '**Искусство и гуманитарные науки:** около 20 000 евро (82 программы)',
        ],
      },
      { t: 'h2', id: 'universities', text: 'Цены и сроки в крупных вузах' },
      { t: 'facts', table: 'fi' },
      { t: 'cta', href: '/institutions/fi', text: 'Все вузы Финляндии' },
      { t: 'cta', href: '/study/fi', text: 'Учёба в Финляндии: направления' },
      { t: 'h2', id: 'extra', text: 'Что ещё нужно оплатить' },
      {
        t: 'ul',
        items: [
          '**Сбор за заявку.** Студенты не из ЕС платят 100 евро за подачу в совместном наборе: подробно в статье [Как подать заявку в Финляндию](/blog/finland-how-to-apply-studyinfo).',
          '**Деньги на жизнь.** Для вида на жительство нужно показать деньги на жизнь: суммы в статье [Сколько денег нужно показать для студенческой визы](/blog/proof-of-funds-student-visa).',
          '**Скидки и стипендии.** Многие финские вузы снижают плату лучшим платным студентам. Условия у каждого вуза свои: смотрите на странице программы.',
        ],
      },
      { t: 'h2', id: 'deadline', text: 'Когда подавать' },
      { t: 'p', text: 'Совместный набор на осень 2027 года проходит в январе. В нашем календаре у 258 программ срок **21 января 2027 г.**, у 71 программы — 5 января, у 34 — 7 января. Сроки по вузам: [сроки подачи в Финляндии](/deadlines/fi).' },
      { t: 'h2', id: 'how', text: 'Как мы считали' },
      {
        t: 'ul',
        items: [
          '**Источник** — Studyinfo, официальный портал приёма в вузы Финляндии. В базе 29 вузов и 1 053 программы на английском на 2027/28 учебный год.',
          '**Медиана** — цена посередине: половина программ дешевле, половина дороже.',
          '**Только обучение.** Жильё, питание и страховка в цену не входят.',
        ],
      },
      { t: 'h2', id: 'sources', text: 'Источники' },
      { t: 'p', text: 'Цены и сроки: [Studyinfo](https://opintopolku.fi/konfo/en/), набор 2027/28. Правила платы: [Study in Finland, плата и стоимость жизни](https://www.studyinfinland.fi/funding-your-studies/fees-and-cost-living). Данные базы YourHEI на 26 ноября 2026 г. Перед подачей сверяйте цену на странице программы.' },
    ],
  },
  en: {
    title: 'Tuition fees in Finland for international students',
    seoTitle: 'Tuition fees in Finland for international students, 2027/28',
    description: 'What a year of study in Finland costs for students from outside the EU: bachelor\'s and master\'s fees by field and university for 2027/28, from Studyinfo data.',
    blocks: [
      { t: 'p', text: 'A year of a bachelor\'s programme in English in Finland costs a student from outside the EU about **EUR 10,000**, a year of a master\'s about **EUR 12,000**. These are typical prices (medians) over 852 fee-paying programmes at 29 Finnish institutions for the academic year 2027/28. Doctoral study is free, and study in Finnish and Swedish is free for everyone. Below are the prices by level, type of institution, field and university.' },
      { t: 'h2', id: 'levels', text: 'Prices by level' },
      {
        t: 'ul',
        items: [
          '**Bachelor\'s:** about EUR 10,000 a year. 80% of programmes cost between EUR 9,500 and EUR 12,000 (263 fee-paying programmes).',
          '**Master\'s:** about EUR 12,000 a year. 80% of programmes cost between EUR 10,000 and EUR 18,000 (589 fee-paying programmes).',
          '**Doctoral:** free. All 139 doctoral programmes in our database have the price 0.',
          '41 bachelor\'s and master\'s programmes in the database also state the price 0. Before you apply, check the terms on the page of such a programme.',
        ],
      },
      { t: 'h2', id: 'types', text: 'Universities and universities of applied sciences' },
      { t: 'p', text: 'Finland has two types of higher education institution. **Universities** focus on research, **universities of applied sciences** (ammattikorkeakoulu) on practice. The second type is cheaper: a typical year costs about **EUR 11,000** there (360 fee-paying programmes, 16 institutions) against about **EUR 13,500** at universities (492 programmes, 13 institutions). Most bachelor\'s programmes in English are at universities of applied sciences: about five in six.' },
      { t: 'h2', id: 'fields', text: 'Prices by field (master\'s)' },
      { t: 'p', text: 'The typical price of a year, lowest first:' },
      {
        t: 'ul',
        items: [
          '**Education:** about EUR 11,000 (12 programmes)',
          '**Business, administration and law:** about EUR 12,000 (114 programmes)',
          '**Information technology:** about EUR 12,000 (88 programmes)',
          '**Social sciences and journalism:** about EUR 12,000 (33 programmes)',
          '**Health:** about EUR 12,000 (25 programmes)',
          '**Engineering:** about EUR 12,500 (139 programmes)',
          '**Natural sciences and mathematics:** about EUR 14,500 (74 programmes)',
          '**Arts and humanities:** about EUR 20,000 (82 programmes)',
        ],
      },
      { t: 'h2', id: 'universities', text: 'Prices and deadlines at the large universities' },
      { t: 'facts', table: 'fi' },
      { t: 'cta', href: '/institutions/fi', text: 'All institutions in Finland' },
      { t: 'cta', href: '/study/fi', text: 'Study in Finland: fields' },
      { t: 'h2', id: 'extra', text: 'What else you pay' },
      {
        t: 'ul',
        items: [
          '**Application fee.** Students from outside the EU pay EUR 100 to apply in the joint application: details in [How to apply to Finland](/blog/finland-how-to-apply-studyinfo).',
          '**Living costs.** For the residence permit you must show money to live on: amounts in [How much money to show for a student visa](/blog/proof-of-funds-student-visa).',
          '**Fee reductions and scholarships.** Many Finnish institutions reduce the fee for their best fee-paying students. The terms differ by institution: see the programme page.',
        ],
      },
      { t: 'h2', id: 'deadline', text: 'When to apply' },
      { t: 'p', text: 'The joint application for autumn 2027 takes place in January. In our calendar 258 programmes have the deadline **21 January 2027**, 71 programmes 5 January and 34 programmes 7 January. Deadlines by university: [application deadlines in Finland](/deadlines/fi).' },
      { t: 'h2', id: 'how', text: 'How we counted' },
      {
        t: 'ul',
        items: [
          '**The source** is Studyinfo, the official admissions portal of Finnish higher education. The database holds 29 institutions and 1,053 programmes in English for the academic year 2027/28.',
          '**The median** is the price in the middle: half of the programmes cost less, half cost more.',
          '**Tuition only.** Housing, food and insurance are not included.',
        ],
      },
      { t: 'h2', id: 'sources', text: 'Sources' },
      { t: 'p', text: 'Prices and deadlines: [Studyinfo](https://opintopolku.fi/konfo/en/), admission 2027/28. Fee rules: [Study in Finland, fees and cost of living](https://www.studyinfinland.fi/funding-your-studies/fees-and-cost-living). YourHEI database as of 26 November 2026. Before you apply, check the price on the programme page.' },
    ],
  },
};
