/**
 * Lists Komerza products/variants (uses KOMERZA_API_KEY from .env.local).
 * Run: npm run komerza:list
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

async function resolveStoreId() {
  if (process.env.KOMERZA_STORE_ID?.trim()) {
    return process.env.KOMERZA_STORE_ID.trim();
  }
  const user = await getJson('https://api.komerza.com/user');
  const stores = user?.data?.stores ?? [];
  if (!stores.length) {
    throw new Error('No stores on this account. Create a store in the Komerza dashboard first.');
  }
  const store = stores.find((s) => s.url === 'fedoravip') ?? stores[0];
  console.log(`Store: ${store.name} (${store.id})`);
  return store.id;
}

const storeId = await resolveStoreId();
const { data: products } = await getJson(
  `https://api.komerza.com/stores/${storeId}/products/all`,
);

console.log('\n--- Products (for .env / checkout) ---\n');

for (const p of products ?? []) {
  console.log(`\n${p.name}`);
  console.log(`  productId: ${p.id}`);
  for (const v of p.variants ?? []) {
    console.log(`  variant "${v.name}": ${v.id} ($${v.cost})`);
  }
}

const hub = products?.find((p) => /hub/i.test(p.name));
const external = products?.find((p) => /external/i.test(p.name));
const bundle = products?.find((p) => /bundle/i.test(p.name));

if (hub?.variants?.[0]) {
  console.log('\n# Suggested env for Script Hub:');
  console.log(`VITE_KOMERZA_SCRIPT_HUB_PRODUCT_ID=${hub.id}`);
  console.log(`VITE_KOMERZA_SCRIPT_HUB_VARIANT_ID=${hub.variants[0].id}`);
}
if (external?.variants?.[0]) {
  console.log('\n# Suggested env for External:');
  console.log(`VITE_KOMERZA_EXTERNAL_PRODUCT_ID=${external.id}`);
  console.log(`VITE_KOMERZA_EXTERNAL_VARIANT_ID=${external.variants[0].id}`);
}
if (bundle?.variants?.[0]) {
  console.log('\n# Suggested env for Bundle:');
  console.log(`VITE_KOMERZA_BUNDLE_PRODUCT_ID=${bundle.id}`);
  console.log(`VITE_KOMERZA_BUNDLE_VARIANT_ID=${bundle.variants[0].id}`);
} else {
  console.log('\n# No Bundle product in Komerza yet — create one in the dashboard.');
}
