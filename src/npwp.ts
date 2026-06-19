import {
  cleanNpwp,
  formatNpwp,
  getNpwpType,
  isValidNpwp,
  to15,
  to16,
} from './core';
import type { IsValidOptions, NpwpType } from './types';

/**
 * A moment.js-style immutable wrapper around an NPWP value.
 *
 * Create one with the {@link npwp} factory and chain methods:
 *
 * @example
 * npwp('091234567890000').format();          // -> '09.123.456.7-890.000'
 * npwp('09.123.456.7-890.000').raw();        // -> '091234567890000'
 * npwp('091234567890000').to16().format();   // -> '0091234567890000'
 * `${npwp('091234567890000')}`;              // -> '09.123.456.7-890.000'
 */
export class Npwp {
  /** The normalised, digits-only value. */
  readonly digits: string;

  constructor(value: string | null | undefined) {
    this.digits = cleanNpwp(value);
  }

  /** Number of digits after normalisation (typically 15 or 16). */
  get length(): number {
    return this.digits.length;
  }

  /** The raw, digits-only value (alias of {@link Npwp.digits}). */
  raw(): string {
    return this.digits;
  }

  /** Display form: `XX.XXX.XXX.X-XXX.XXX` for 15 digits, plain for 16. */
  format(): string {
    return formatNpwp(this.digits);
  }

  /** Structural validity, plus Luhn checksum when `{ checksum: true }`. */
  isValid(options?: IsValidOptions): boolean {
    return isValidNpwp(this.digits, options);
  }

  /** Detected taxpayer type. */
  type(): NpwpType {
    return getNpwpType(this.digits);
  }

  /** New instance in 16-digit form (`0` prepended to a 15-digit value). */
  to16(): Npwp {
    return new Npwp(to16(this.digits));
  }

  /** New instance in 15-digit form (leading `0` stripped from a 16-digit value). */
  to15(): Npwp {
    return new Npwp(to15(this.digits));
  }

  /** Same as {@link Npwp.format}; lets the instance be used in template strings. */
  toString(): string {
    return this.format();
  }
}

/**
 * Factory for the chainable {@link Npwp} wrapper.
 *
 * @example
 * import { npwp } from 'npwp-formatter';
 * npwp('091234567890000').isValid(); // -> true
 */
export function npwp(value: string | null | undefined): Npwp {
  return new Npwp(value);
}
