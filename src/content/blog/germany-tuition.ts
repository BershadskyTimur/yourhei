import type { Article } from '@/lib/blog/types';

// The counts are taken in the YourHEI database on 26.11.2026 from the international programmes loaded from the DAAD database
// (data/generated/germany.json): 224 institutions, 2 205 programmes, 1 585 of them with a price (1 325 with the price 0). The yearly
// price of a paid programme is the one DAAD states (a price per semester counted twice); the median is taken over the paid programmes.
// The rules of Baden-Württemberg and TUM are those of their official pages, checked on 26.11.2026.
export const germanyTuition: Article = {
  slug: 'germany-tuition-fees-international-students',
  published: '2026-12-21',
  updated: '2026-12-21',
  ru: {
    title: 'Сколько стоит учёба в Германии: где бесплатно, а где платят',
    seoTitle: 'Стоимость обучения в Германии для иностранцев, 2027',
    description: 'Где в Германии учиться бесплатно, а где платят студенты не из ЕС: Баден-Вюртемберг, TUM, частные вузы и цены англоязычных программ по данным DAAD.',
    blocks: [
      { t: 'p', text: 'В Германии большинство программ на английском бесплатны и для иностранцев. В нашей базе 2 205 международных программ 224 вузов из базы DAAD, у 1 585 из них указана цена, и у **1 325 (84 %) она равна нулю**. Платят в трёх случаях: в вузах земли Баден-Вюртемберг, в Мюнхенском техническом университете (TUM) и в частных вузах. Ниже правила и цены.' },
      { t: 'h2', id: 'free', text: 'Где учиться бесплатно' },
      { t: 'p', text: 'В большинстве государственных университетов плата за обучение не берётся ни с немцев, ни с иностранцев. Так, по данным нашей базы бесплатны все программы с известной ценой в этих вузах:' },
      {
        t: 'ul',
        items: [
          '[Йенский университет](/institutions/de/university-of-jena): 26 из 26 программ',
          '[Кёльнский университет](/institutions/de/university-of-cologne): 25 из 25',
          '[Байройтский университет](/institutions/de/university-of-bayreuth): 25 из 25',
          '[Боннский университет](/institutions/de/university-of-bonn): 43 из 44',
          '[Гёттингенский университет](/institutions/de/university-of-gottingen): 41 из 43',
          '[Мюнхенский университет (LMU)](/institutions/de/ludwig-maximilians-universitat-munchen): 32 из 34',
        ],
      },
      { t: 'p', text: 'Бесплатно не значит совсем без платежей: каждый семестр все студенты платят **семестровый взнос** (Semesterbeitrag). Его размер задаёт вуз, часто в него входит проездной. Ещё нужно показать деньги на жизнь для визы: [сколько денег нужно показать](/blog/proof-of-funds-student-visa).' },
      { t: 'h2', id: 'bw', text: 'Баден-Вюртемберг: 1 500 евро за семестр' },
      { t: 'p', text: 'С зимнего семестра 2017/18 вузы земли Баден-Вюртемберг берут со студентов не из ЕС и ЕЭЗ **1 500 евро за семестр**, то есть 3 000 евро в год. Среди этих вузов — университеты Гейдельберга, Тюбингена, Фрайбурга, Штутгарта и Технологический институт Карлсруэ. Плату не платят, например, докторанты, студенты по обмену, беженцы и иностранцы, получившие аттестат в Германии: полный список — на странице министерства земли.' },
      { t: 'note', text: 'В базе DAAD у многих программ этих вузов стоит цена 0 «для всех». Это цена без земельной платы: студенту не из ЕС нужно добавить 1 500 евро за семестр.' },
      { t: 'h2', id: 'tum', text: 'TUM: от 2 000 до 6 000 евро за семестр' },
      { t: 'p', text: 'Мюнхенский технический университет с зимнего семестра 2024/25 берёт плату с новых студентов не из ЕС. По странице TUM, обычно это **2 000 или 3 000 евро за семестр** в бакалавриате и **4 000 или 6 000 евро** в магистратуре, плюс семестровый взнос. Докторанты и студенты по обмену не платят. В соседнем [Мюнхенском университете (LMU)](/institutions/de/ludwig-maximilians-universitat-munchen) такой платы нет. Страница вуза: [TUM](/institutions/de/technical-university-of-munich).' },
      { t: 'h2', id: 'paid', text: 'Платные программы: около 10 000 евро в год' },
      { t: 'p', text: 'В нашей базе 260 платных программ. Типичная цена года — около **10 200 евро** (медиана). Бакалавриат: около 11 900 евро (22 программы), магистратура: около 10 100 евро (236 программ). Большинство платных программ — в частных вузах:' },
      {
        t: 'ul',
        items: [
          '[International School of Management (ISM)](/institutions/de/international-school-of-management-ism-de): около 13 000 евро в год (12 программ)',
          '[Университет логистики Кюне](/institutions/de/kuehne-logistics-university): около 17 600 евро (5 программ)',
          '[Frankfurt School of Finance & Management](/institutions/de/frankfurt-school-of-finance-management-de): около 17 750 евро (10 программ)',
          '[WHU – Otto Beisheim School of Management](/institutions/de/whu-otto-beisheim-school-of-management-de): около 20 200 евро (7 программ)',
          '[HHL Leipzig Graduate School of Management](/institutions/de/hhl-leipzig-graduate-school-of-management-de): около 20 250 евро (6 программ)',
        ],
      },
      { t: 'p', text: 'Платные программы бывают и в государственных вузах: в [RWTH Aachen](/institutions/de/rwth-aachen-university) у 16 из 44 программ с известной ценой указана плата, обычно 12 000 евро в год. Поэтому цену проверяйте на странице каждой программы, а не по вузу в целом.' },
      { t: 'cta', href: '/institutions/de', text: 'Все вузы Германии' },
      { t: 'cta', href: '/study/de', text: 'Учёба в Германии: направления' },
      { t: 'h2', id: 'apply', text: 'Как подать заявку' },
      { t: 'p', text: 'Куда и когда подавать: [Как подать заявку в университет Германии](/blog/germany-how-to-apply-uni-assist). Какие документы нужны: [Документы для учёбы в Германии](/blog/germany-admission-documents-anabin-blocked-account). Сравнение с Чехией и Финляндией: [Бесплатно ли учиться в Германии, Чехии и Финляндии](/blog/free-tuition-germany-czechia-finland).' },
      { t: 'h2', id: 'sources', text: 'Источники' },
      { t: 'p', text: 'Цены программ: база международных программ DAAD, данные базы YourHEI на 26 ноября 2026 г. Правила: [министерство науки Баден-Вюртемберга, плата для иностранных студентов](https://mwk.baden-wuerttemberg.de/de/hochschulen-studium/studieren-in-bw/studienfinanzierung/gebuehren-fuer-internationale-studierende-und-zweitstudium/tuition-fees-for-international-students); [TUM, плата для студентов не из ЕС](https://www.tum.de/en/studies/fees/tuition); [DAAD, расходы на учёбу и жизнь](https://www.daad.de/en/studying-in-germany/living-in-germany/finances/). Проверено 26 ноября 2026 г.' },
    ],
  },
  en: {
    title: 'Tuition in Germany: where it is free and where you pay',
    seoTitle: 'Tuition fees in Germany for international students, 2027',
    description: 'Where study in Germany is free and where students from outside the EU pay: Baden-Württemberg, TUM, private universities and English-taught programme prices.',
    blocks: [
      { t: 'p', text: 'In Germany most programmes in English are free for international students too. Our database holds 2,205 international programmes of 224 institutions from the DAAD database; 1,585 of them state a price, and **for 1,325 (84%) it is zero**. You pay in three cases: at universities in the state of Baden-Württemberg, at the Technical University of Munich (TUM) and at private universities. Below are the rules and the prices.' },
      { t: 'h2', id: 'free', text: 'Where study is free' },
      { t: 'p', text: 'Most public universities charge no tuition to Germans or to international students. In our database, for example, every programme with a known price is free at these universities:' },
      {
        t: 'ul',
        items: [
          '[University of Jena](/institutions/de/university-of-jena): 26 of 26 programmes',
          '[University of Cologne](/institutions/de/university-of-cologne): 25 of 25',
          '[University of Bayreuth](/institutions/de/university-of-bayreuth): 25 of 25',
          '[University of Bonn](/institutions/de/university-of-bonn): 43 of 44',
          '[University of Göttingen](/institutions/de/university-of-gottingen): 41 of 43',
          '[LMU Munich](/institutions/de/ludwig-maximilians-universitat-munchen): 32 of 34',
        ],
      },
      { t: 'p', text: 'Free does not mean no payments at all: every semester all students pay a **semester contribution** (Semesterbeitrag). The university sets the amount, and it often includes a public transport ticket. You also need to show money to live on for the visa: [how much money to show](/blog/proof-of-funds-student-visa).' },
      { t: 'h2', id: 'bw', text: 'Baden-Württemberg: EUR 1,500 a semester' },
      { t: 'p', text: 'Since the winter semester 2017/18, universities in the state of Baden-Württemberg charge students from outside the EU and the EEA **EUR 1,500 a semester**, that is EUR 3,000 a year. They include the universities of Heidelberg, Tübingen, Freiburg and Stuttgart and the Karlsruhe Institute of Technology. Among those who do not pay are doctoral students, exchange students, refugees and international students who obtained their school-leaving qualification in Germany: the full list is on the state ministry page.' },
      { t: 'note', text: 'In the DAAD database many programmes of these universities show the price 0 "for all". That price leaves out the state fee: a student from outside the EU has to add EUR 1,500 a semester.' },
      { t: 'h2', id: 'tum', text: 'TUM: EUR 2,000 to 6,000 a semester' },
      { t: 'p', text: 'Since the winter semester 2024/25 the Technical University of Munich charges new students from outside the EU. According to the TUM page, it is usually **EUR 2,000 or 3,000 a semester** for a bachelor\'s and **EUR 4,000 or 6,000** for a master\'s, plus the semester contribution. Doctoral and exchange students do not pay. The neighbouring [LMU Munich](/institutions/de/ludwig-maximilians-universitat-munchen) has no such fee. University page: [TUM](/institutions/de/technical-university-of-munich).' },
      { t: 'h2', id: 'paid', text: 'Paid programmes: about EUR 10,000 a year' },
      { t: 'p', text: 'Our database holds 260 paid programmes. The typical price of a year is about **EUR 10,200** (median). Bachelor\'s: about EUR 11,900 (22 programmes), master\'s: about EUR 10,100 (236 programmes). Most paid programmes are at private universities:' },
      {
        t: 'ul',
        items: [
          '[International School of Management (ISM)](/institutions/de/international-school-of-management-ism-de): about EUR 13,000 a year (12 programmes)',
          '[Kuehne Logistics University](/institutions/de/kuehne-logistics-university): about EUR 17,600 (5 programmes)',
          '[Frankfurt School of Finance & Management](/institutions/de/frankfurt-school-of-finance-management-de): about EUR 17,750 (10 programmes)',
          '[WHU – Otto Beisheim School of Management](/institutions/de/whu-otto-beisheim-school-of-management-de): about EUR 20,200 (7 programmes)',
          '[HHL Leipzig Graduate School of Management](/institutions/de/hhl-leipzig-graduate-school-of-management-de): about EUR 20,250 (6 programmes)',
        ],
      },
      { t: 'p', text: 'Public universities have paid programmes too: at [RWTH Aachen](/institutions/de/rwth-aachen-university) 16 of 44 programmes with a known price charge a fee, usually EUR 12,000 a year. So check the price on the page of each programme, not for the university as a whole.' },
      { t: 'cta', href: '/institutions/de', text: 'All institutions in Germany' },
      { t: 'cta', href: '/study/de', text: 'Study in Germany: fields' },
      { t: 'h2', id: 'apply', text: 'How to apply' },
      { t: 'p', text: 'Where and when to apply: [How to apply to a German university](/blog/germany-how-to-apply-uni-assist). Which documents you need: [Documents for studying in Germany](/blog/germany-admission-documents-anabin-blocked-account). A comparison with Czechia and Finland: [Is study free in Germany, Czechia and Finland](/blog/free-tuition-germany-czechia-finland).' },
      { t: 'h2', id: 'sources', text: 'Sources' },
      { t: 'p', text: 'Programme prices: the DAAD international programmes database, YourHEI database as of 26 November 2026. Rules: [Baden-Württemberg Ministry of Science, tuition fees for international students](https://mwk.baden-wuerttemberg.de/de/hochschulen-studium/studieren-in-bw/studienfinanzierung/gebuehren-fuer-internationale-studierende-und-zweitstudium/tuition-fees-for-international-students); [TUM, tuition fees for students from non-EU countries](https://www.tum.de/en/studies/fees/tuition); [DAAD, costs of study and living](https://www.daad.de/en/studying-in-germany/living-in-germany/finances/). Checked on 26 November 2026.' },
    ],
  },
};
