## Что меняется

<!-- Коротко: что и зачем. -->

## SEO QA (docs/SEO_QA_PLAYBOOK.md)

- [ ] `npm test`, `npm run lint`, `npx tsc --noEmit`, `npm run build` без ошибок (`src/app/sitemap.test.ts` проходит)
- [ ] Локально: `npx next start -p 3210` и `node scripts/seo-qa.mjs http://localhost:3210` — `all checks passed`
- [ ] В картах сайта нет школ, vocational, `Pty`, неранжированных колледжей, «тонких» вузов, `/p/2+`, `login?next=`, адресов с `?`
- [ ] Если затронуты `sitemap.ts`, `robots.ts`, `config/seo.ts`, `proxy.ts`, `lib/seo/*`, `next.config.ts` или шаблоны страниц — есть «да» владельца
- [ ] У вузов нет `<lastmod>`; на «О проекте» нет «без рекламы»; слаги не меняются без 301
- [ ] После выкладки: сборка Cloudflare `success` и `node scripts/seo-qa.mjs` по живому сайту — `all checks passed`
