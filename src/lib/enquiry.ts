/** The enquiry form's fields and its validation, shared by the page script and the tests. */

export const ENQUIRY_FORM_NAME = 'enquiry';

export type EnquiryField = 'name' | 'company' | 'email';
export type EnquiryValues = Record<EnquiryField | 'message', string>;
export type EnquiryErrors = Partial<Record<EnquiryField, string>>;

/** The order fields appear in, which is the order errors are reported and focused. */
export const REQUIRED_FIELDS: readonly EnquiryField[] = ['name', 'company', 'email'];

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function checkEnquiry(values: EnquiryValues): EnquiryErrors {
  const errors: EnquiryErrors = {};
  if (!values.name.trim()) errors.name = 'Enter your name.';
  if (!values.company.trim()) errors.company = 'Enter your company name.';
  if (!values.email.trim()) errors.email = 'Enter your work email.';
  else if (!EMAIL.test(values.email.trim())) errors.email = 'Enter an email address in the format name@company.co.uk.';
  return errors;
}

export function errorSummary(count: number): string {
  return count === 1 ? 'Please check 1 field before sending.' : `Please check ${count} fields before sending.`;
}

/** The body Netlify Forms expects: URL-encoded, with the form's name. */
export function encodeEnquiry(values: EnquiryValues): string {
  return new URLSearchParams({ 'form-name': ENQUIRY_FORM_NAME, ...values }).toString();
}
