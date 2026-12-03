import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateContact, validateEnquiry } from './form-validator.ts';

const baseContact = {
  fullName: 'Test User',
  email: 'test@example.com',
  subject: 'General',
  message: 'A message of sufficient length.'
};

test('accepts a South African mobile number with a leading zero and spaces', () => {
  const errors = validateContact({ ...baseContact, phone: '064 058 6323' });
  assert.deepEqual(errors, []);
});

test('accepts a South African number in international +27 format', () => {
  const errors = validateContact({ ...baseContact, phone: '+27 64 058 6323' });
  assert.deepEqual(errors, []);
});

test('rejects a phone number containing letters', () => {
  const errors = validateContact({ ...baseContact, phone: 'call-me' });
  assert.ok(errors.includes('Phone number format is invalid'));
});

test('enquiry accepts a local leading-zero number', () => {
  const errors = validateEnquiry({
    fullName: 'Test User',
    email: 'test@example.com',
    enquiryType: 'course_info',
    message: 'A message of sufficient length.',
    phone: '0640586323'
  } as any);
  assert.deepEqual(errors, []);
});
