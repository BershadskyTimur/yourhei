import type { Article } from '@/lib/blog/types';

// The counts are taken from the YourHEI deadline calendar (data/generated/deadlines.json, built 07.11.2026 from the programme data):
// deadlines in January 2027 that are open to students from outside the EU (dates only for EU students left out). A row of the calendar
// is one institution, one date and one intake; "programmes" is the sum of the programmes behind the rows.
export const januaryDeadlines: Article = {
  slug: 'january-2027-application-deadlines',
  published: '2026-12-17',
  updated: '2026-12-17',
  ru: {
    title: 'Сроки подачи в январе 2027: куда ещё успеть поступить',
    seoTitle: 'Сроки подачи в вузы Европы в январе 2027 года',
    description: 'Какие вузы Швеции, Финляндии, Германии, Нидерландов и Чехии закрывают приём в январе 2027: даты, число программ и крупные вузы по нашему календарю.',
    blocks: [
      { t: 'p', text: 'Январь — главный месяц подачи в Европе. В нашем календаре в январе 2027 года заканчивается приём на **1 632 программы** в 147 вузах пяти стран (мы считали только сроки, открытые для студентов не из ЕС). Больше всего программ в Швеции (974, срок 15 января) и Финляндии (387, в основном 21 января). Ниже даты по странам и вузы, где таких программ больше всего.' },
      { t: 'h2', id: 'sweden', text: 'Швеция: 15 января' },
      { t: 'p', text: 'У всех 974 программ 31 шведского вуза в нашем календаре один срок: **15 января 2027 г.** Это общий срок осеннего набора на universityadmissions.se. Больше всего программ:' },
      {
        t: 'ul',
        items: [
          '[Лундский университет](/institutions/se/lund-university): 125 программ',
          '[Уппсальский университет](/institutions/se/uppsala-university): 112',
          '[Стокгольмский университет](/institutions/se/stockholm-university): 102',
          '[Гётеборгский университет](/institutions/se/university-of-gothenburg): 66',
          '[Королевский технологический институт (KTH)](/institutions/se/royal-institute-of-technology): 57',
        ],
      },
      { t: 'p', text: 'Как подать: [Как подать заявку в вуз Швеции](/blog/sweden-how-to-apply-universityadmissions). Сколько стоит: [Сколько стоит обучение в Швеции](/blog/sweden-tuition-fees-international-students).' },
      { t: 'h2', id: 'finland', text: 'Финляндия: 5, 7 и 21 января' },
      { t: 'p', text: 'В Финляндии в январе 387 программ в 25 вузах. Основной срок совместного набора — **21 января 2027 г.** (258 программ). У 71 программы срок 5 января, у 34 — 7 января. Больше всего программ:' },
      {
        t: 'ul',
        items: [
          '[Университет Аалто](/institutions/fi/aalto-university): 87 программ',
          '[Университет Тампере](/institutions/fi/university-of-tampere): 45',
          '[Восточнофинляндский университет](/institutions/fi/university-of-eastern-finland): 27',
          '[Университет искусств Хельсинки](/institutions/fi/university-of-the-arts-helsinki): 26',
          '[Университет Йювяскюля](/institutions/fi/university-of-jyvaskyla): 25',
        ],
      },
      { t: 'p', text: 'Как подать: [Как подать заявку в Финляндию](/blog/finland-how-to-apply-studyinfo). Цены: [Сколько стоит обучение в Финляндии](/blog/finland-tuition-fees-international-students).' },
      { t: 'h2', id: 'germany', text: 'Германия: 15 и 31 января' },
      { t: 'p', text: 'В Германии в январе 217 программ в 76 вузах. У 192 из них срок **15 января 2027 г.**: это обычный срок подачи на летний семестр, а у части магистратур — ранний срок на зимний. У 23 программ срок 31 января. Больше всего программ:' },
      {
        t: 'ul',
        items: [
          '[Высшая техническая школа Ингольштадта](/institutions/de/technische-hochschule-ingolstadt-de): 13 программ',
          '[Рейнско-Вестфальский технический университет Ахена](/institutions/de/rwth-aachen-university): 12',
          '[Трирский университет](/institutions/de/trier-university): 12',
          '[Ганноверский университет имени Лейбница](/institutions/de/leibniz-university-hannover): 11',
          '[Штутгартский университет](/institutions/de/university-of-stuttgart): 8',
        ],
      },
      { t: 'p', text: 'Как подать: [Как подать заявку в университет Германии](/blog/germany-how-to-apply-uni-assist). Документы: [Документы для учёбы в Германии](/blog/germany-admission-documents-anabin-blocked-account).' },
      { t: 'h2', id: 'netherlands', text: 'Нидерланды: 15 января' },
      { t: 'p', text: 'В Нидерландах 15 января — срок Studielink для программ с ограниченным набором (numerus fixus), а также срок части магистратур. В нашем календаре в январе 32 программы в 13 вузах, больше всего в [Делфтском техническом университете](/institutions/nl/delft-university-of-technology) (8) и [Университете Эразма Роттердамского](/institutions/nl/erasmus-university-rotterdam) (4). Подробно: [Studielink и сроки подачи](/blog/netherlands-application-deadlines-studielink).' },
      { t: 'h2', id: 'czechia', text: 'Чехия: 31 января' },
      { t: 'p', text: 'В Чехии в январе в нашем календаре 22 англоязычные программы двух вузов со сроком **31 января 2027 г.**: [Технический университет Остравы (VŠB)](/institutions/cz/vsb-technical-university-of-ostrava) (18) и [Технический университет Либерца](/institutions/cz/technical-university-of-liberec) (4). У большинства чешских программ в нашем календаре сроки весной. Как подать: [Как поступить в университет Чехии](/blog/czechia-how-to-apply-universities).' },
      { t: 'h2', id: 'scholarships', text: 'Стипендии с январскими сроками' },
      {
        t: 'ul',
        items: [
          '**Stipendium Hungaricum.** В наборе 2026/27 срок был 15 января. Дату нового набора смотрите в объявлении программы: [как подать заявку](/blog/stipendium-hungaricum-how-to-apply).',
          '**Erasmus Mundus.** Приём в совместные магистратуры обычно идёт с октября по январь, у каждой программы свой срок: [как поступить](/blog/erasmus-mundus-joint-masters-how-to-apply).',
        ],
      },
      { t: 'h2', id: 'check', text: 'Перед подачей' },
      {
        t: 'ol',
        items: [
          'Откройте страницу вуза на YourHEI и программу: там срок и ссылка на официальную страницу подачи.',
          'Проверьте, для кого срок: в календаре отмечено, если дата только для студентов из ЕС или только для иностранцев.',
          'Подготовьте документы заранее: отмечайте готовое в [чек-листе документов](/checklist).',
        ],
      },
      { t: 'cta', href: '/deadlines', text: 'Все сроки подачи' },
      { t: 'cta', href: '/catalog', text: 'Найти программы' },
      { t: 'h2', id: 'how', text: 'Как мы считали' },
      { t: 'p', text: 'Числа взяты из календаря сроков YourHEI: сроки программ, собранные с официальных порталов приёма (universityadmissions.se, Studyinfo, Studielink, DAAD, Study in Czechia). Учтены даты января 2027 года, открытые для студентов не из ЕС. Сроки меняются: перед подачей сверяйте дату на странице программы.' },
    ],
  },
  en: {
    title: 'January 2027 application deadlines: where you can still apply',
    seoTitle: 'University application deadlines in Europe, January 2027',
    description: 'Which universities in Sweden, Finland, Germany, the Netherlands and Czechia close applications in January 2027: dates, programme counts and the largest universities.',
    blocks: [
      { t: 'p', text: 'January is the main application month in Europe. In our calendar, applications close in January 2027 for **1,632 programmes** at 147 institutions in five countries (we counted only the deadlines open to students from outside the EU). Most of the programmes are in Sweden (974, deadline 15 January) and Finland (387, mostly 21 January). Below are the dates by country and the universities with the most such programmes.' },
      { t: 'h2', id: 'sweden', text: 'Sweden: 15 January' },
      { t: 'p', text: 'All 974 programmes of 31 Swedish institutions in our calendar share one deadline: **15 January 2027**. It is the general autumn-round deadline on universityadmissions.se. The most programmes:' },
      {
        t: 'ul',
        items: [
          '[Lund University](/institutions/se/lund-university): 125 programmes',
          '[Uppsala University](/institutions/se/uppsala-university): 112',
          '[Stockholm University](/institutions/se/stockholm-university): 102',
          '[University of Gothenburg](/institutions/se/university-of-gothenburg): 66',
          '[KTH Royal Institute of Technology](/institutions/se/royal-institute-of-technology): 57',
        ],
      },
      { t: 'p', text: 'How to apply: [How to apply to a university in Sweden](/blog/sweden-how-to-apply-universityadmissions). What it costs: [Tuition fees in Sweden](/blog/sweden-tuition-fees-international-students).' },
      { t: 'h2', id: 'finland', text: 'Finland: 5, 7 and 21 January' },
      { t: 'p', text: 'Finland has 387 programmes at 25 institutions closing in January. The main joint-application deadline is **21 January 2027** (258 programmes). 71 programmes close on 5 January and 34 on 7 January. The most programmes:' },
      {
        t: 'ul',
        items: [
          '[Aalto University](/institutions/fi/aalto-university): 87 programmes',
          '[University of Tampere](/institutions/fi/university-of-tampere): 45',
          '[University of Eastern Finland](/institutions/fi/university-of-eastern-finland): 27',
          '[University of the Arts Helsinki](/institutions/fi/university-of-the-arts-helsinki): 26',
          '[University of Jyväskylä](/institutions/fi/university-of-jyvaskyla): 25',
        ],
      },
      { t: 'p', text: 'How to apply: [How to apply to Finland](/blog/finland-how-to-apply-studyinfo). Prices: [Tuition fees in Finland](/blog/finland-tuition-fees-international-students).' },
      { t: 'h2', id: 'germany', text: 'Germany: 15 and 31 January' },
      { t: 'p', text: 'Germany has 217 programmes at 76 institutions closing in January. 192 of them close on **15 January 2027**: the usual deadline for the summer semester, and for some master\'s programmes an early deadline for the winter one. 23 programmes close on 31 January. The most programmes:' },
      {
        t: 'ul',
        items: [
          '[Technische Hochschule Ingolstadt](/institutions/de/technische-hochschule-ingolstadt-de): 13 programmes',
          '[RWTH Aachen University](/institutions/de/rwth-aachen-university): 12',
          '[Trier University](/institutions/de/trier-university): 12',
          '[Leibniz University Hannover](/institutions/de/leibniz-university-hannover): 11',
          '[University of Stuttgart](/institutions/de/university-of-stuttgart): 8',
        ],
      },
      { t: 'p', text: 'How to apply: [How to apply to a German university](/blog/germany-how-to-apply-uni-assist). Documents: [Documents for studying in Germany](/blog/germany-admission-documents-anabin-blocked-account).' },
      { t: 'h2', id: 'netherlands', text: 'The Netherlands: 15 January' },
      { t: 'p', text: 'In the Netherlands, 15 January is the Studielink deadline for programmes with limited places (numerus fixus) and the deadline of some master\'s programmes. Our calendar has 32 programmes at 13 institutions in January, most of them at [Delft University of Technology](/institutions/nl/delft-university-of-technology) (8) and [Erasmus University Rotterdam](/institutions/nl/erasmus-university-rotterdam) (4). Details: [Studielink and application deadlines](/blog/netherlands-application-deadlines-studielink).' },
      { t: 'h2', id: 'czechia', text: 'Czechia: 31 January' },
      { t: 'p', text: 'In Czechia our calendar has 22 English-taught programmes of two institutions with the deadline **31 January 2027**: [VŠB – Technical University of Ostrava](/institutions/cz/vsb-technical-university-of-ostrava) (18) and [Technical University of Liberec](/institutions/cz/technical-university-of-liberec) (4). Most Czech programmes in our calendar have spring deadlines. How to apply: [How to apply to a Czech university](/blog/czechia-how-to-apply-universities).' },
      { t: 'h2', id: 'scholarships', text: 'Scholarships with January deadlines' },
      {
        t: 'ul',
        items: [
          '**Stipendium Hungaricum.** In the 2026/27 round the deadline was 15 January. Check the date of the new round in the programme\'s call: [how to apply](/blog/stipendium-hungaricum-how-to-apply).',
          '**Erasmus Mundus.** Joint master\'s programmes usually take applications from October to January, each with its own deadline: [how to apply](/blog/erasmus-mundus-joint-masters-how-to-apply).',
        ],
      },
      { t: 'h2', id: 'check', text: 'Before you apply' },
      {
        t: 'ol',
        items: [
          'Open the university page on YourHEI and the programme: it shows the deadline and a link to the official application page.',
          'Check who the deadline is for: the calendar marks dates only for EU students or only for international students.',
          'Prepare the documents early: tick off what is ready in the [document checklist](/checklist).',
        ],
      },
      { t: 'cta', href: '/deadlines', text: 'All application deadlines' },
      { t: 'cta', href: '/catalog', text: 'Find programmes' },
      { t: 'h2', id: 'how', text: 'How we counted' },
      { t: 'p', text: 'The figures come from the YourHEI deadline calendar: programme deadlines collected from the official admissions portals (universityadmissions.se, Studyinfo, Studielink, DAAD, Study in Czechia). We counted the January 2027 dates open to students from outside the EU. Deadlines change: before you apply, check the date on the programme page.' },
    ],
  },
};
