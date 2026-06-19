import { describe, expect, it } from 'vitest';
import { Npwp, npwp } from '../src/index';

describe('npwp() chainable wrapper', () => {
  it('normalises on construction', () => {
    const n = npwp('09.123.456.7-890.000');
    expect(n).toBeInstanceOf(Npwp);
    expect(n.raw()).toBe('091234567890000');
    expect(n.length).toBe(15);
  });

  it('formats and validates', () => {
    const n = npwp('091234567890000');
    expect(n.format()).toBe('09.123.456.7-890.000');
    expect(n.isValid()).toBe(true);
    expect(n.type()).toBe('pribadi');
  });

  it('supports checksum option through the wrapper', () => {
    expect(npwp('012345678901237').isValid({ checksum: true })).toBe(true);
    expect(npwp('012345678901238').isValid({ checksum: true })).toBe(false);
  });

  it('chains conversions and stays immutable', () => {
    const base = npwp('091234567890000');
    expect(base.to16().format()).toBe('0091234567890000');
    expect(base.to16().to15().format()).toBe('09.123.456.7-890.000');
    // original is untouched
    expect(base.raw()).toBe('091234567890000');
  });

  it('stringifies to the formatted value', () => {
    expect(`${npwp('091234567890000')}`).toBe('09.123.456.7-890.000');
    expect(String(npwp('091234567890000'))).toBe('09.123.456.7-890.000');
  });

  it('handles nullish input gracefully', () => {
    const n = npwp(null);
    expect(n.raw()).toBe('');
    expect(n.length).toBe(0);
    expect(n.isValid()).toBe(false);
    expect(n.type()).toBe('unknown');
  });
});
