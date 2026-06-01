export function orderStatusTone(status: string): 'ok' | 'pending' | 'bad' | 'neutral' {
  const s = status.toLowerCase();
  if (s.includes('complete') || s.includes('paid') || s.includes('deliver')) return 'ok';
  if (s.includes('pend') || s.includes('process')) return 'pending';
  if (s.includes('fail') || s.includes('cancel') || s.includes('refund')) return 'bad';
  return 'neutral';
}

export function formatOrderStatus(status: string) {
  const s = status.trim();
  if (!s) return 'Unknown';
  return s.charAt(0).toUpperCase() + s.slice(1).replace(/_/g, ' ');
}
