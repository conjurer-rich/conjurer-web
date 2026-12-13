import { describe, expect, it } from 'vitest';
import { checkEnquiry, encodeEnquiry, errorSummary, type EnquiryValues } from '../../src/lib/enquiry';

const VALID: EnquiryValues = { name: 'Ada Lovelace', company: 'Analytical Engines Ltd', email: 'ada@engines.co.uk', message: '' };

describe('checkEnquiry', () => {
  it('accepts a complete enquiry with no message', () => {
    expect(checkEnquiry(VALID)).toEqual({});
  });

  it('reports each missing required field, ignoring whitespace', () => {
    expect(checkEnquiry({ name: ' ', company: '', email: '\t', message: 'Hello' })).toEqual({
      name: 'Enter your name.',
      company: 'Enter your company name.',
      email: 'Enter your work email.',
    });
  });

  it('reports an email address with no domain', () => {
    expect(checkEnquiry({ ...VALID, email: 'ada@engines' })).toEqual({
      email: 'Enter an email address in the format name@company.co.uk.',
    });
  });

  it('accepts an email address with surrounding spaces', () => {
    expect(checkEnquiry({ ...VALID, email: '  ada@engines.co.uk ' })).toEqual({});
  });
});

describe('errorSummary', () => {
  it('uses the singular for one field', () => {
    expect(errorSummary(1)).toBe('Please check 1 field before sending.');
  });

  it('uses the plural for several fields', () => {
    expect(errorSummary(3)).toBe('Please check 3 fields before sending.');
  });
});

describe('encodeEnquiry', () => {
  it('names the Netlify form first and URL-encodes every field', () => {
    const body = encodeEnquiry({ ...VALID, message: 'Firmware & test rigs' });
    expect(body.startsWith('form-name=enquiry&')).toBe(true);
    expect(Object.fromEntries(new URLSearchParams(body))).toEqual({ 'form-name': 'enquiry', ...VALID, message: 'Firmware & test rigs' });
  });
});
