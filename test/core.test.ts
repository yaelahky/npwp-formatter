import { describe, expect, it } from 'vitest';
import {
  cleanNpwp,
  formatNpwp,
  getNpwpType,
  isValidNpwp,
  luhnIsValid,
  to15,
  to16,
} from '../src/index';

// Luhn-valid 15-digit sample (check digit computed so the whole string passes).
const VALID_15 = '012345678901237';
// Corporate 16-digit form = '0' + 15-digit; a leading zero keeps Luhn validity.
const VALID_16 = '0012345678901237';

describe('cleanNpwp', () => {
  it('strips dots, dashes and spaces', () => {
    expect(cleanNpwp('09.123.456.7-890.000')).toBe('091234567890000');
    expect(cleanNpwp('  09 123 456 ')).toBe('09123456');
  });

  it('returns empty string for nullish input', () => {
    expect(cleanNpwp(null)).toBe('');
    expect(cleanNpwp(undefined)).toBe('');
    expect(cleanNpwp('')).toBe('');
  });
});

describe('formatNpwp', () => {
  it('formats 15 digits as XX.XXX.XXX.X-XXX.XXX', () => {
    expect(formatNpwp('091234567890000')).toBe('09.123.456.7-890.000');
  });

  it('re-formats already-formatted / messy input', () => {
    expect(formatNpwp('09.123.456.7-890.000')).toBe('09.123.456.7-890.000');
    expect(formatNpwp(' 09 123 456 7 890 000 ')).toBe('09.123.456.7-890.000');
  });

  it('leaves 16 digits as plain digits', () => {
    expect(formatNpwp('0091234567890000')).toBe('0091234567890000');
  });

  it('returns cleaned digits unchanged for other lengths', () => {
    expect(formatNpwp('123')).toBe('123');
    expect(formatNpwp('')).toBe('');
  });
});

describe('luhnIsValid', () => {
  it('accepts known-valid sequences', () => {
    expect(luhnIsValid(VALID_15)).toBe(true);
    expect(luhnIsValid('4539148803436467')).toBe(true);
  });

  it('rejects invalid sequences and empty input', () => {
    expect(luhnIsValid('012345678901238')).toBe(false);
    expect(luhnIsValid('1234567890123456')).toBe(false);
    expect(luhnIsValid('')).toBe(false);
  });
});

describe('isValidNpwp', () => {
  it('passes structural check for 15 and 16 digits', () => {
    expect(isValidNpwp('09.123.456.7-890.000')).toBe(true);
    expect(isValidNpwp('0091234567890000')).toBe(true);
  });

  it('fails structural check for wrong length', () => {
    expect(isValidNpwp('1234567890123')).toBe(false); // 13
    expect(isValidNpwp('')).toBe(false);
    expect(isValidNpwp(null)).toBe(false);
  });

  it('applies Luhn only when checksum: true', () => {
    expect(isValidNpwp(VALID_15, { checksum: true })).toBe(true);
    expect(isValidNpwp(VALID_16, { checksum: true })).toBe(true);
    expect(isValidNpwp('012345678901238', { checksum: true })).toBe(false);
    // Same number passes without checksum (structurally fine).
    expect(isValidNpwp('012345678901238')).toBe(true);
  });
});

describe('getNpwpType', () => {
  it('detects badan from 15-digit prefix 01-03', () => {
    expect(getNpwpType('011234567890000')).toBe('badan');
  });

  it('detects pribadi from 15-digit prefix 04-09', () => {
    expect(getNpwpType('071234567890000')).toBe('pribadi');
  });

  it('treats a NIK-based 16-digit (no leading 0) as pribadi', () => {
    expect(getNpwpType('3271234567890123')).toBe('pribadi');
  });

  it('classifies the 16-digit corporate form via its core prefix', () => {
    expect(getNpwpType('0011234567890000')).toBe('badan');
  });

  it('returns unknown for unrecognised prefix or wrong length', () => {
    expect(getNpwpType('001234567890000')).toBe('unknown'); // prefix 00
    expect(getNpwpType('123')).toBe('unknown');
  });
});

describe('to16 / to15', () => {
  it('to16 prepends a zero to 15-digit input', () => {
    expect(to16('091234567890000')).toBe('0091234567890000');
  });

  it('to16 leaves 16-digit input unchanged', () => {
    expect(to16('0091234567890000')).toBe('0091234567890000');
  });

  it('to15 strips the leading zero of a corporate 16-digit form', () => {
    expect(to15('0091234567890000')).toBe('091234567890000');
  });

  it('to15 leaves a NIK-based 16-digit (no leading 0) unchanged', () => {
    expect(to15('3271234567890123')).toBe('3271234567890123');
  });
});
