/**
 * Lists Komerza products/variants (uses KOMERZA_API_KEY from .env.local).
 * Run: node scripts/list-komerza-products.mjs
 */
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const envPath = resolve(__dirname, '../.env.local');

function loadEnv() {
  try {
    const raw = readFileSync(envPath, 'utf8');
    for (const line of raw.split('\n')) {
      const t = line.trim();
      if (!t || t.startsWith('#')) continue;
      const i = t.indexOf('=');
      if (i === -1) continue;
      const key = t.slice(0, i).trim();
      const val = t.slice(i + 1).trim();
      if (!process.env[key]) process.env[key] = val;
    }
  } catch {
    /* optional */
  }
}

loadEnv();

const apiKey = process.env.KOMERZA_API_KEY?.trim();
if (!apiKey) {
  console.error('Set KOMERZA_API_KEY in fedora-web/.env.local');
  process.exit(1);
}

const headers = {
  Authorization: `Bearer ${apiKey}`,
  'User-Agent': 'FedoraVip-Website/1.0',
  Accept: 'application/json',
};

async function getJson(url) {
  const res = await fetch(url, { headers });
  const text = await res.text();
  let body;
  try {
    body = JSON.parse(text);
  } catch {
    body = text;
  }
  if (!res.ok) {
    throw new Error(`${res.status} ${url}\n${typeof body === 'string' ? body : JSON.stringify(body, null, 2)}`);
  }
  return body;
}

const storeId =
  process.env.KOMERZA_STORE_ID?.trim() ||
  'c4690873-3b33-45e4-9ca6-5163b4b45324';

const urls = [
  'https://api.komerza.com/user/stores',
  'https://api.komerza.com/stores',
  `https://api.komerza.com/stores/${storeId}`,
  `https://api.komerza.com/stores/${storeId}/products`,
  `https://api.komerza.com/stores/${storeId}/products?limit=50`,
];

for (const url of urls) {
  try {
    console.log('\n---', url, '---\n');
    const data = await getJson(url);
    console.log(JSON.stringify(data, null, 2));
  } catch (e) {
    console.error(String(e.message || e).split('\n')[0]);
  }
}
