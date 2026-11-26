// The person behind the site: the founder, who signs the blog articles. His name is in the messages (Author.name).
export const AUTHOR_SLUG = 'timur-bershadsky';
export const AUTHOR_PATH = `/authors/${AUTHOR_SLUG}`;
/** The name in Latin letters, the same in every language (structured data). */
export const AUTHOR_LATIN_NAME = 'Timur Bershadsky';
export const AUTHOR_CYRILLIC_NAME = 'Тимур Бершадский';

/** The public contact address of the site (set at build time; the domain address when it is not set). */
export const contactEmail = (): string => process.env.NEXT_PUBLIC_CONTACT_EMAIL || 'support@yourhei.com';
