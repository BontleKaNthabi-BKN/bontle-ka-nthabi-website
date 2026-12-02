const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December'
];

/**
 * Format a number as a South African rand amount with space thousands
 * separators. Implemented manually so server and client output are always
 * identical (Intl output can differ between Node ICU versions and browsers,
 * which causes Vue hydration mismatches).
 */
export function formatPrice(value: number): string {
  const rounded = Math.round(value);
  return String(rounded).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

/**
 * Deterministic long date, e.g. "2 December 2026".
 */
export function formatLongDate(date: Date): string {
  return `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}
