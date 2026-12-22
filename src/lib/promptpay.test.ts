import { describe, expect, it } from 'vitest';
import {
  buildPromptPayPayload,
  computeCrc16Ccitt,
  formatPromptPayAccount,
  maskPromptPayTarget,
} from './promptpay';

describe('PromptPay EMVCo QR Payload Engine', () => {
  it('computes CRC-16/CCITT-FALSE accurately on standard test vector', () => {
    expect(computeCrc16Ccitt('123456789')).toBe('29B1');
  });

  it('builds exact EMVCo static payload for Thai 10-digit mobile number', () => {
    // Verified against canonical EMVCo MPM v1.0 PromptPay reference vector
    const payload = buildPromptPayPayload('081-234-5678');
    expect(payload).toBe('00020101021129370016A0000006770101110113006681234567853037645802TH6304823E');
  });

  it('builds exact EMVCo dynamic payload with amount for mobile number', () => {
    const payload = buildPromptPayPayload('0812345678', 1990);
    expect(payload).toContain('010212'); // Dynamic indicator
    expect(payload).toContain('01130066812345678');
    expect(payload).toContain('54071990.00');
    expect(payload).toContain('5303764');
    expect(payload).toContain('5802TH');
    // Verify self-consistent CRC
    const body = payload.slice(0, -4);
    const crc = payload.slice(-4);
    expect(computeCrc16Ccitt(body)).toBe(crc);
  });

  it('supports 13-digit National ID / Tax ID with subtag 02', () => {
    const account = formatPromptPayAccount('1-2345-67890-12-3');
    expect(account).toEqual({ subtag: '02', value: '1234567890123' });
    const payload = buildPromptPayPayload('1234567890123', 990.5);
    expect(payload).toContain('02131234567890123');
    expect(payload).toContain('5406990.50');
  });

  it('supports 15-digit e-Wallet ID with subtag 03', () => {
    const account = formatPromptPayAccount('140000123456789');
    expect(account).toEqual({ subtag: '03', value: '140000123456789' });
  });

  it('rejects invalid phone or negative amount', () => {
    expect(() => buildPromptPayPayload('12345')).toThrow();
    expect(() => buildPromptPayPayload('0812345678', -50)).toThrow();
  });

  it('masks mobile and national ID cleanly for UI display', () => {
    expect(maskPromptPayTarget('0812345678')).toBe('081-XXX-5678');
    expect(maskPromptPayTarget('1234567890123')).toBe('1-XXXX-XXXXX-12-3');
  });
});
