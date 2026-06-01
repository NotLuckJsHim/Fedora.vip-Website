export function formatOrderId(id: string) {
  return id.replace(/^#/, '').trim();
}

export function formatOrderIdShort(id: string, max = 20) {
  const clean = formatOrderId(id);
  if (clean.length <= max) return clean;
  return `${clean.slice(0, 10)}…${clean.slice(-4)}`;
}

export function formatOrderDate(iso: string) {
  try {
    return new Date(iso).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}
