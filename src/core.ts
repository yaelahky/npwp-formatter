import type { IsValidOptions, NpwpType } from './types';

/** Length of the legacy NPWP format (`XX.XXX.XXX.X-XXX.XXX`). */
export const NPWP_15_LENGTH = 15;
/** Length of the current NPWP format (16-digit / NIK-based). */
export const NPWP_16_LENGTH = 16;

/** 2-digit prefixes (in the 15-digit core) that denote a corporate taxpayer. */
const BADAN_PREFIXES = new Set(['01', '02', '03']);
/** 2-digit prefixes (in the 15-digit core) that denote an individual taxpayer. */
const PRIBADI_PREFIXES = new Set(['04', '05', '06', '07', '08', '09']);

/**
 * Remove every non-digit character, returning only the raw digits.
 *
 * Accepts `null`/`undefined` defensively and returns an empty string for them,
 * so callers never have to guard against nullish input.
 *
 * @example
 * cleanNpwp('09.123.456.7-890.000'); // -> '091234567890000'
 */
export function cleanNpwp(value: string | null | undefined): string {
  if (value == null) return '';
  return String(value).replace(/\D/g, '');
}

/**
 * Format an NPWP for display.
 *
 * - 15 digits -> grouped as `XX.XXX.XXX.X-XXX.XXX`.
 * - 16 digits -> returned as plain digits (the official 16-digit/NIK format
 *   carries no punctuation).
 * - any other length -> the cleaned digits are returned unchanged.
 *
 * The input is normalised first, so already-formatted or messy input is fine.
 *
 * @example
 * formatNpwp('091234567890000');       // -> '09.123.456.7-890.000'
 * formatNpwp('0091234567890000');      // -> '0091234567890000'
 */
export function formatNpwp(value: string | null | undefined): string {
  const d = cleanNpwp(value);
  if (d.length !== NPWP_15_LENGTH) return d;
  return `${d.slice(0, 2)}.${d.slice(2, 5)}.${d.slice(5, 8)}.${d.slice(8, 9)}-${d.slice(9, 12)}.${d.slice(12, 15)}`;
}

/**
 * Standard Luhn (mod-10) checksum validation over a string of digits.
 * Used by {@link isValidNpwp} when `checksum: true`.
 */
export function luhnIsValid(digits: string): boolean {
  if (!digits) return false;
  let sum = 0;
  let double = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let n = digits.charCodeAt(i) - 48; // '0' === 48
    if (n < 0 || n > 9) return false;
    if (double) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    double = !double;
  }
  return sum % 10 === 0;
}

/**
 * Validate an NPWP.
 *
 * Structural rules (always applied): after normalisation the value must be
 * exactly 15 or 16 digits. With `{ checksum: true }` the digits must also pass
 * the Luhn checksum.
 *
 * @example
 * isValidNpwp('09.123.456.7-890.000');                 // structural only
 * isValidNpwp('091234567890000', { checksum: true });  // + Luhn
 */
export function isValidNpwp(
  value: string | null | undefined,
  options: IsValidOptions = {},
): boolean {
  const d = cleanNpwp(value);
  const structural = d.length === NPWP_15_LENGTH || d.length === NPWP_16_LENGTH;
  if (!structural) return false;
  if (options.checksum) return luhnIsValid(d);
  return true;
}

/** Internal: reduce any accepted form to its underlying 15-digit core, or `null`. */
function fifteenDigitCore(digits: string): string | null {
  if (digits.length === NPWP_15_LENGTH) return digits;
  // 16-digit corporate/non-resident form is a leading '0' + the 15-digit NPWP.
  if (digits.length === NPWP_16_LENGTH && digits.startsWith('0')) {
    return digits.slice(1);
  }
  return null;
}

/**
 * Determine the taxpayer type from the NPWP.
 *
 * - A 16-digit number that does not start with `0` is treated as a NIK-based
 *   NPWP for a resident individual -> `pribadi`.
 * - Otherwise the leading 2-digit code of the 15-digit core decides:
 *   `01`-`03` -> `badan`, `04`-`09` -> `pribadi`.
 */
export function getNpwpType(value: string | null | undefined): NpwpType {
  const d = cleanNpwp(value);
  if (d.length === NPWP_16_LENGTH && !d.startsWith('0')) return 'pribadi';
  const core = fifteenDigitCore(d);
  if (core === null) return 'unknown';
  const prefix = core.slice(0, 2);
  if (BADAN_PREFIXES.has(prefix)) return 'badan';
  if (PRIBADI_PREFIXES.has(prefix)) return 'pribadi';
  return 'unknown';
}

/**
 * Convert a 15-digit NPWP to its 16-digit form by prepending `0`.
 * 16-digit input is returned unchanged; any other length yields the cleaned
 * digits unchanged.
 */
export function to16(value: string | null | undefined): string {
  const d = cleanNpwp(value);
  if (d.length === NPWP_15_LENGTH) return `0${d}`;
  return d;
}

/**
 * Convert a 16-digit corporate-form NPWP (`0` + 15 digits) back to 15 digits.
 * A 15-digit input is returned unchanged. A NIK-based 16-digit NPWP (not
 * starting with `0`) cannot be shortened and is returned unchanged.
 */
export function to15(value: string | null | undefined): string {
  const d = cleanNpwp(value);
  if (d.length === NPWP_16_LENGTH && d.startsWith('0')) return d.slice(1);
  return d;
}
