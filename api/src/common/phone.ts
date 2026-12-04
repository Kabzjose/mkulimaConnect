/** Convert a validated Kenyan local or international number to an E.164-style value. */
export function normalizePhoneNumber(phone: string): string {
  const compact = phone.replace(/[\s().-]/g, '');
  if (compact.startsWith('+')) return compact;
  if (compact.startsWith('0')) return `+254${compact.slice(1)}`;
  if (compact.startsWith('254')) return `+${compact}`;
  return `+${compact}`;
}
