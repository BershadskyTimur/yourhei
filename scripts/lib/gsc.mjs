// Read-only access to the Google Search Console API with the service account key that lives OUTSIDE the project
// (setup and how to revoke it: docs/seo/GSC_API_SETUP.md). Shared by gsc-export.mjs and index-sample.mjs. Needs no packages.
// Settings (both optional): GOOGLE_APPLICATION_CREDENTIALS = path to the key file (default ~/.config/claude-seo/service_account.json),
//                           GSC_PROPERTY = property name (default sc-domain:yourhei.com).
import { createSign } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const SCOPE = 'https://www.googleapis.com/auth/webmasters.readonly'; // read-only on purpose
export const SITE = process.env.GSC_PROPERTY || 'sc-domain:yourhei.com';
const expand = (p) => (p.startsWith('~') ? join(homedir(), p.slice(1)) : p);
const KEY_PATH = expand(process.env.GOOGLE_APPLICATION_CREDENTIALS || '~/.config/claude-seo/service_account.json');
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---- access token from the service account key (the key itself is never printed) ----
let token;
async function getToken() {
  if (token) return token;
  const sa = JSON.parse(readFileSync(KEY_PATH, 'utf8'));
  const b64 = (v) => Buffer.from(typeof v === 'string' ? v : JSON.stringify(v)).toString('base64url');
  const now = Math.floor(Date.now() / 1000);
  const head = b64({ alg: 'RS256', typ: 'JWT' });
  const claim = b64({ iss: sa.client_email, scope: SCOPE, aud: sa.token_uri || 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 });
  const sig = createSign('RSA-SHA256').update(`${head}.${claim}`).sign(sa.private_key).toString('base64url');
  const res = await fetch(sa.token_uri || 'https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${head}.${claim}.${sig}` }),
  });
  const json = await res.json();
  if (!json.access_token) throw new Error(`could not get a token: ${res.status} ${json.error || ''} ${json.error_description || ''}`);
  return (token = json.access_token);
}

export async function api(method, url, body) {
  for (let attempt = 1; ; attempt++) {
    let res;
    try {
      res = await fetch(url, {
        method,
        headers: { Authorization: `Bearer ${await getToken()}`, 'Content-Type': 'application/json' },
        body: body ? JSON.stringify(body) : undefined,
      });
    } catch (e) {
      if (attempt < 4) { await sleep(2000 * attempt); continue; } // network hiccup (ECONNRESET and the like)
      throw e;
    }
    if ((res.status === 429 || res.status >= 500) && attempt < 4) { await sleep(2000 * attempt); continue; }
    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(`${method} ${url.split('?')[0]} -> ${res.status} ${json.error?.message || ''}`);
    return json;
  }
}

/** URL Inspection of one address (the limits are 600 requests a minute and 2 000 a day per property). */
export async function inspectUrl(url) {
  const { inspectionResult } = await api('POST', 'https://searchconsole.googleapis.com/v1/urlInspection/index:inspect', { inspectionUrl: url, siteUrl: SITE, languageCode: 'en' });
  return inspectionResult;
}

export const csvCell = (v) => (/[",\n]/.test(String(v ?? '')) ? `"${String(v).replaceAll('"', '""')}"` : String(v ?? ''));
export const toCsv = (head, rows) => [head, ...rows].map((r) => r.map(csvCell).join(',')).join('\n') + '\n';
