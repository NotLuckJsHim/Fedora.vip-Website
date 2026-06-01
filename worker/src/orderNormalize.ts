type KomerzaLineItem = {
  name?: string;
  productName?: string;
  quantity?: number;
  variantName?: string;
  amount?: number;
  lineTotal?: number;
};

export type KomerzaOrder = {
  id?: string;
  status?: string;
  dateCreated?: string;
  amount?: number;
  amountPaid?: number;
  currencyCode?: string;
  gateway?: string;
  items?: KomerzaLineItem[];
  deliveredItems?: Array<{
    content?: string;
    licenseKey?: string;
    key?: string;
    value?: string;
  }>;
};

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

/** Detect Komerza amounts stored in minor units (e.g. 999 → 9.99). */
export function resolveMoneyValue(value: number, lineTotalsHint: number[] = []): number {
  if (!Number.isFinite(value) || value <= 0) return 0;

  const sumLines = lineTotalsHint.filter((n) => n > 0).reduce((a, b) => a + b, 0);

  if (sumLines > 0) {
    if (Math.abs(value - sumLines) < 0.02) return round2(value);
    if (Math.abs(value / 100 - sumLines) < 0.02) return round2(value / 100);
    if (Math.abs(value - sumLines * 100) < 1) return round2(sumLines);
  }

  if (value >= 100 && Math.abs(value - Math.round(value)) < 1e-9) {
    const asMajor = value / 100;
    if (asMajor > 0 && asMajor <= 10_000) return round2(asMajor);
  }

  return round2(value);
}

function normalizeLineItem(raw: KomerzaLineItem) {
  const quantity =
    typeof raw.quantity === 'number' && raw.quantity > 0
      ? Math.min(raw.quantity, 99)
      : 1;

  const unitRaw = typeof raw.amount === 'number' ? raw.amount : undefined;
  const lineRaw = typeof raw.lineTotal === 'number' ? raw.lineTotal : undefined;

  let lineTotal = lineRaw ? resolveMoneyValue(lineRaw, unitRaw ? [unitRaw * quantity] : []) : 0;
  let unitPrice = unitRaw ? resolveMoneyValue(unitRaw, lineTotal ? [lineTotal / quantity] : []) : 0;

  if (lineTotal <= 0 && unitPrice > 0) lineTotal = round2(unitPrice * quantity);
  if (unitPrice <= 0 && lineTotal > 0) unitPrice = round2(lineTotal / quantity);

  return {
    name: String(raw.productName ?? raw.name ?? 'Product').slice(0, 120),
    quantity,
    variantName:
      typeof raw.variantName === 'string' ? raw.variantName.slice(0, 80) : undefined,
    unitPrice: unitPrice > 0 ? unitPrice : undefined,
    lineTotal: lineTotal > 0 ? lineTotal : undefined,
  };
}

export function resolveOrderTotal(raw: KomerzaOrder, lineTotals: number[]): number {
  const candidates: number[] = [];
  if (typeof raw.amountPaid === 'number' && Number.isFinite(raw.amountPaid) && raw.amountPaid > 0) {
    candidates.push(raw.amountPaid);
  }
  if (typeof raw.amount === 'number' && Number.isFinite(raw.amount) && raw.amount > 0) {
    candidates.push(raw.amount);
  }

  for (const candidate of candidates) {
    const resolved = resolveMoneyValue(candidate, lineTotals);
    if (resolved > 0) return resolved;
  }

  const sumLines = lineTotals.reduce((a, b) => a + b, 0);
  return sumLines > 0 ? round2(sumLines) : 0;
}

export function extractLicenseKeys(order: KomerzaOrder): string[] {
  const keys: string[] = [];
  for (const item of order.deliveredItems ?? []) {
    const k = item.licenseKey ?? item.key ?? item.content ?? item.value;
    if (k && typeof k === 'string' && k.length <= 512) keys.push(k);
  }
  return keys;
}

export function normalizeOrder(raw: KomerzaOrder) {
  const status =
    typeof raw.status === 'string' ? raw.status.slice(0, 64) : 'unknown';
  const currency =
    typeof raw.currencyCode === 'string' ? raw.currencyCode.slice(0, 8) : 'USD';

  const items = (raw.items ?? []).slice(0, 50).map(normalizeLineItem);
  const lineTotals = items
    .map((i) => i.lineTotal)
    .filter((n): n is number => typeof n === 'number' && n > 0);

  return {
    id: typeof raw.id === 'string' ? raw.id.slice(0, 64) : 'unknown',
    status,
    createdAt: raw.dateCreated ?? new Date().toISOString(),
    total: resolveOrderTotal(raw, lineTotals),
    currency,
    gateway:
      typeof raw.gateway === 'string' ? raw.gateway.slice(0, 32) : undefined,
    items,
    licenseKeys: extractLicenseKeys(raw),
  };
}
