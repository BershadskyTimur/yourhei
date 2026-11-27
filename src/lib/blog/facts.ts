// Tables of figures from the YourHEI database that an article shows with a `facts` block (src/lib/blog/types.ts).
// The figures were counted in the database on the day in `counted` (published institutions and programmes, test rows left out),
// so the article page asks the database nothing. Only the nearest deadline is taken when the page is built, from the deadline
// calendar (data/generated/deadlines.json), so that it never shows a date that has passed.
//
// How the figures were counted:
// - programmes: published programmes of the institution (all of them are taught in English in these countries' data);
// - tuition: the median of the yearly price for students from outside the EU over the programmes with a price above zero
//   (a price per semester counted twice); left out when fewer than 20 programmes of the institution have one;
// - institutions with the most programmes first.

export interface FactsName {
  en: string;
  ru?: string;
}

export interface FactsInstitutionRow {
  country: string;
  slug: string;
  names: FactsName;
  programmes: number;
  bachelor: number;
  master: number;
  /** typical yearly price for students from outside the EU, or null when the database does not have enough prices */
  tuition: { amount: number; currency: string } | null;
}

export interface FactsProgrammeRow {
  /** the official name of the programme (not translated) */
  programme: string;
  country: string;
  slug: string;
  names: FactsName;
}

export type FactsColumn = 'programmes' | 'bachelor' | 'master' | 'tuition' | 'deadline';

export type FactsTable =
  | { kind: 'institutions'; counted: string; columns: FactsColumn[]; rows: FactsInstitutionRow[] }
  | { kind: 'programmes'; counted: string; rows: FactsProgrammeRow[] };

const eur = (amount: number) => ({ amount, currency: 'EUR' });
const COUNTED = '2026-11-26';

export const FACT_TABLES: Record<string, FactsTable> = {
  // 39 institutions, 1 481 programmes (382 bachelor's, 1 099 master's); 501 programmes have a price for students from outside the EU,
  // median EUR 22 900 a year
  nl: {
    kind: 'institutions',
    counted: COUNTED,
    columns: ['programmes', 'bachelor', 'master', 'tuition', 'deadline'],
    rows: [
      { country: 'NL', slug: 'leiden-university', names: { en: 'Leiden University', ru: 'Лейденский университет' }, programmes: 224, bachelor: 24, master: 200, tuition: eur(22900) },
      { country: 'NL', slug: 'university-of-groningen', names: { en: 'University of Groningen', ru: 'Университет Гронингена' }, programmes: 171, bachelor: 35, master: 136, tuition: eur(22800) },
      { country: 'NL', slug: 'vrije-universiteit-amsterdam', names: { en: 'Vrije Universiteit Amsterdam', ru: 'Амстердамский свободный университет' }, programmes: 148, bachelor: 24, master: 124, tuition: null },
      { country: 'NL', slug: 'university-of-amsterdam', names: { en: 'University of Amsterdam', ru: 'Амстердамский университет' }, programmes: 125, bachelor: 24, master: 101, tuition: eur(25900) },
      { country: 'NL', slug: 'utrecht-university', names: { en: 'Utrecht University', ru: 'Утрехтский университет' }, programmes: 99, bachelor: 10, master: 89, tuition: null },
      { country: 'NL', slug: 'tilburg-university-nl', names: { en: 'Tilburg University', ru: 'Тилбургский университет' }, programmes: 77, bachelor: 14, master: 63, tuition: null },
      { country: 'NL', slug: 'maastricht-university', names: { en: 'Maastricht University', ru: 'Университет Маастрихта' }, programmes: 69, bachelor: 14, master: 55, tuition: null },
      { country: 'NL', slug: 'wittenborg-university-of-applied-sciences-nl', names: { en: 'Wittenborg University of Applied Sciences' }, programmes: 60, bachelor: 20, master: 40, tuition: eur(11800) },
      { country: 'NL', slug: 'erasmus-university-rotterdam', names: { en: 'Erasmus University Rotterdam', ru: 'Университет Эразма Роттердамского' }, programmes: 58, bachelor: 13, master: 45, tuition: null },
      { country: 'NL', slug: 'radboud-university', names: { en: 'Radboud University', ru: 'Университет Радбода' }, programmes: 51, bachelor: 10, master: 41, tuition: eur(19555) },
    ],
  },
  // 224 institutions, 2 205 international programmes (340 bachelor's, 1 718 master's). No price column: the database mostly holds the
  // DAAD price "0" for all students, while Baden-Württemberg and TUM charge students from outside the EU (the article says so).
  de: {
    kind: 'institutions',
    counted: COUNTED,
    columns: ['programmes', 'bachelor', 'master', 'deadline'],
    rows: [
      { country: 'DE', slug: 'technical-university-of-munich', names: { en: 'Technical University of Munich', ru: 'Мюнхенский технический университет' }, programmes: 77, bachelor: 11, master: 65, tuition: null },
      { country: 'DE', slug: 'university-of-bonn', names: { en: 'University of Bonn', ru: 'Боннский университет' }, programmes: 47, bachelor: 0, master: 40, tuition: null },
      { country: 'DE', slug: 'university-of-gottingen', names: { en: 'University of Göttingen', ru: 'Гёттингенский университет' }, programmes: 46, bachelor: 3, master: 34, tuition: null },
      { country: 'DE', slug: 'srh-university-de', names: { en: 'SRH University' }, programmes: 46, bachelor: 21, master: 25, tuition: null },
      { country: 'DE', slug: 'rwth-aachen-university', names: { en: 'RWTH Aachen University', ru: 'Рейнско-Вестфальский технический университет Ахена' }, programmes: 45, bachelor: 0, master: 45, tuition: null },
      { country: 'DE', slug: 'fau-erlangen-nurnberg-de', names: { en: 'FAU Erlangen-Nürnberg', ru: 'Университет Эрлангена — Нюрнберга' }, programmes: 42, bachelor: 5, master: 36, tuition: null },
      { country: 'DE', slug: 'university-of-tubingen', names: { en: 'University of Tübingen', ru: 'Тюбингенский университет' }, programmes: 41, bachelor: 2, master: 34, tuition: null },
      { country: 'DE', slug: 'dresden-university-of-technology-de', names: { en: 'Dresden University of Technology', ru: 'Дрезденский технический университет' }, programmes: 36, bachelor: 0, master: 34, tuition: null },
      { country: 'DE', slug: 'ludwig-maximilians-universitat-munchen', names: { en: 'Ludwig-Maximilians-Universität München', ru: 'Мюнхенский университет' }, programmes: 34, bachelor: 0, master: 20, tuition: null },
      { country: 'DE', slug: 'university-of-potsdam', names: { en: 'University of Potsdam', ru: 'Потсдамский университет' }, programmes: 33, bachelor: 1, master: 27, tuition: null },
    ],
  },
  // 29 institutions, 1 053 programmes (285 bachelor's, 629 master's); 852 have a price above zero for students from outside the EU,
  // median EUR 12 000 a year
  fi: {
    kind: 'institutions',
    counted: COUNTED,
    columns: ['programmes', 'bachelor', 'master', 'tuition', 'deadline'],
    rows: [
      { country: 'FI', slug: 'aalto-university', names: { en: 'Aalto University', ru: 'Университет Аалто' }, programmes: 126, bachelor: 1, master: 118, tuition: eur(17000) },
      { country: 'FI', slug: 'university-of-helsinki', names: { en: 'University of Helsinki', ru: 'Хельсинкский университет' }, programmes: 91, bachelor: 4, master: 73, tuition: eur(15000) },
      { country: 'FI', slug: 'university-of-tampere', names: { en: 'University of Tampere', ru: 'Университет Тампере' }, programmes: 90, bachelor: 0, master: 53, tuition: eur(12000) },
      { country: 'FI', slug: 'laurea-university-of-applied-sciences-fi', names: { en: 'Laurea University of Applied Sciences' }, programmes: 79, bachelor: 56, master: 23, tuition: eur(9500) },
      { country: 'FI', slug: 'lappeenranta-lahti-university-of-technology-lut', names: { en: 'LUT University', ru: 'Лаппеэнрантский технологический университет' }, programmes: 73, bachelor: 21, master: 40, tuition: eur(15000) },
      { country: 'FI', slug: 'metropolia-university-of-applied-sciences', names: { en: 'Metropolia University of Applied Sciences', ru: 'Университет прикладных наук Метрополия' }, programmes: 64, bachelor: 36, master: 28, tuition: eur(11500) },
      { country: 'FI', slug: 'university-of-oulu', names: { en: 'University of Oulu', ru: 'Оулуский университет' }, programmes: 46, bachelor: 4, master: 34, tuition: eur(10000) },
      { country: 'FI', slug: 'university-of-eastern-finland', names: { en: 'University of Eastern Finland', ru: 'Восточнофинляндский университет' }, programmes: 43, bachelor: 8, master: 26, tuition: eur(10000) },
      { country: 'FI', slug: 'university-of-turku', names: { en: 'University of Turku', ru: 'Университет Турку' }, programmes: 41, bachelor: 1, master: 23, tuition: eur(12000) },
    ],
  },
  // all 4 Hungarian institutions with programmes: 89 programmes (26 bachelor's, 63 master's), median EUR 7 000 a year
  hu: {
    kind: 'institutions',
    counted: COUNTED,
    columns: ['programmes', 'bachelor', 'master', 'tuition'],
    rows: [
      { country: 'HU', slug: 'corvinus-university-of-budapest', names: { en: 'Corvinus University of Budapest', ru: 'Университет Корвина' }, programmes: 39, bachelor: 8, master: 31, tuition: eur(8000) },
      { country: 'HU', slug: 'budapest-university-of-technology-and-economics', names: { en: 'Budapest University of Technology and Economics', ru: 'Будапештский университет технологии и экономики' }, programmes: 28, bachelor: 9, master: 19, tuition: eur(7000) },
      { country: 'HU', slug: 'obuda-university', names: { en: 'Óbuda University', ru: 'Обудский университет' }, programmes: 20, bachelor: 8, master: 12, tuition: eur(6400) },
      { country: 'HU', slug: 'university-of-szeged', names: { en: 'University of Szeged', ru: 'Сегедский университет' }, programmes: 2, bachelor: 1, master: 1, tuition: null },
    ],
  },
  // the programmes whose official name says Erasmus Mundus (or EMJM): 24 programmes at 15 institutions in 4 countries
  // (two names of one Aalto programme, Re:Play and REPLAY, counted once)
  'erasmus-mundus': {
    kind: 'programmes',
    counted: COUNTED,
    rows: [
      { programme: 'Communications and Data Science', country: 'FI', slug: 'aalto-university', names: { en: 'Aalto University', ru: 'Университет Аалто' } },
      { programme: 'Cybersecurity and Assurance (CYBERSURE)', country: 'FI', slug: 'aalto-university', names: { en: 'Aalto University', ru: 'Университет Аалто' } },
      { programme: 'Re:Anima', country: 'FI', slug: 'aalto-university', names: { en: 'Aalto University', ru: 'Университет Аалто' } },
      { programme: 'REPLAY – The European Game Design Masters', country: 'FI', slug: 'aalto-university', names: { en: 'Aalto University', ru: 'Университет Аалто' } },
      { programme: 'Security and Cloud Computing (SECCLO)', country: 'FI', slug: 'aalto-university', names: { en: 'Aalto University', ru: 'Университет Аалто' } },
      { programme: 'Smart Systems Integrated Solutions (SSIs)', country: 'FI', slug: 'aalto-university', names: { en: 'Aalto University', ru: 'Университет Аалто' } },
      { programme: 'Engineering of Data-intensive Intelligent Software Systems (EDISS)', country: 'FI', slug: 'abo-akademi-university', names: { en: 'Åbo Akademi University', ru: 'Академия Або' } },
      { programme: 'Teaching, Learning, and Multilingual Education (TELME)', country: 'FI', slug: 'abo-akademi-university', names: { en: 'Åbo Akademi University', ru: 'Академия Або' } },
      { programme: 'European Joint MBA: AI for Business Transformation', country: 'FI', slug: 'haaga-helia-university-of-applied-sciences', names: { en: 'Haaga-Helia University of Applied Sciences' } },
      { programme: 'Sustainable Biomass and Bioproducts Engineering (SBBE)', country: 'FI', slug: 'lappeenranta-lahti-university-of-technology-lut', names: { en: 'LUT University', ru: 'Лаппеэнрантский технологический университет' } },
      { programme: 'Clinical Linguistics', country: 'FI', slug: 'university-of-eastern-finland', names: { en: 'University of Eastern Finland', ru: 'Восточнофинляндский университет' } },
      { programme: 'Imaging and Light in Extended Reality (IMLEX)', country: 'FI', slug: 'university-of-eastern-finland', names: { en: 'University of Eastern Finland', ru: 'Восточнофинляндский университет' } },
      { programme: 'Radiation and its Effects on MicroElectronics and Photonics Technologies', country: 'FI', slug: 'university-of-jyvaskyla', names: { en: 'University of Jyväskylä', ru: 'Университет Йювяскюля' } },
      { programme: 'Redesigning the Post-Industrial City (RePIC)', country: 'FI', slug: 'university-of-oulu', names: { en: 'University of Oulu', ru: 'Оулуский университет' } },
      { programme: 'Sustainable Mineral and Metal Processing Engineering (PROMISE)', country: 'FI', slug: 'university-of-oulu', names: { en: 'University of Oulu', ru: 'Оулуский университет' } },
      { programme: 'Artificial Intelligence for Sustainable Societies (AISS)', country: 'FI', slug: 'university-of-tampere', names: { en: 'University of Tampere', ru: 'Университет Тампере' } },
      { programme: 'Euroculture: European Politics, Culture, and Society in a Global Context', country: 'DE', slug: 'university-of-gottingen', names: { en: 'University of Göttingen', ru: 'Гёттингенский университет' } },
      { programme: 'EUROPHOTONICS', country: 'DE', slug: 'karlsruhe-institute-of-technology', names: { en: 'Karlsruhe Institute of Technology', ru: 'Технологический институт Карлсруэ' } },
      { programme: 'MemBioMed: From Membrane Biology to Neuroscience and Experimental Medicine', country: 'DE', slug: 'osnabruck-university', names: { en: 'Osnabrück University', ru: 'Оснабрюкский университет' } },
      { programme: 'Social Psychology of Transformation (SPOT)', country: 'DE', slug: 'international-psychoanalytic-university-berlin-de', names: { en: 'International Psychoanalytic University Berlin' } },
      { programme: 'Advanced Methods in Particle Physics', country: 'DE', slug: 'tu-dortmund-university-de', names: { en: 'TU Dortmund University', ru: 'Технический университет Дортмунда' } },
      { programme: 'PuppArts', country: 'CZ', slug: 'academy-of-performing-arts-in-prague', names: { en: 'Academy of Performing Arts in Prague', ru: 'Академия исполнительских искусств в Праге' } },
      { programme: 'PuppeTry – Puppet Artist', country: 'CZ', slug: 'academy-of-performing-arts-in-prague', names: { en: 'Academy of Performing Arts in Prague', ru: 'Академия исполнительских искусств в Праге' } },
      { programme: 'Plant Biology for Sustainable Production', country: 'SE', slug: 'swedish-university-of-agricultural-sciences', names: { en: 'Swedish University of Agricultural Sciences', ru: 'Шведский сельскохозяйственный университет' } },
    ],
  },
};
