/**
 * Classification of a taxpayer (Wajib Pajak) derived from the NPWP number.
 *
 * - `pribadi` — individual taxpayer (orang pribadi), including NIK-based 16-digit NPWP.
 * - `badan`   — corporate / entity taxpayer (badan).
 * - `unknown` — could not be determined (wrong length, unrecognised prefix, etc.).
 */
export type NpwpType = 'pribadi' | 'badan' | 'unknown';

/** Options for {@link isValidNpwp} / {@link Npwp.isValid}. */
export interface IsValidOptions {
  /**
   * When `true`, additionally verify the number with the Luhn checksum
   * algorithm. When `false` (default) only structural validation is done
   * (length is 15 or 16 and the value contains digits only).
   *
   * @defaultValue false
   */
  checksum?: boolean;
}
