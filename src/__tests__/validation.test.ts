import {
  validateConfirmPassword,
  validateEmail,
  validateFullName,
  validatePassword,
  validateStudentId,
  validateTopic,
} from '@/utils/validation';

describe('form validation', () => {
  it('accepts a valid email and rejects a malformed one', () => {
    expect(validateEmail('juan@ustp.edu.ph')).toBeUndefined();
    expect(validateEmail('juan@ustp')).toBe('Enter a valid email, like juan@ustp.edu.ph.');
  });

  it('requires an email', () => {
    expect(validateEmail('   ')).toBe('Email is required.');
  });

  it('rejects a password shorter than 6 characters', () => {
    expect(validatePassword('12345')).toBe('Password must be at least 6 characters.');
    expect(validatePassword('123456')).toBeUndefined();
  });

  it('reports a password confirmation mismatch', () => {
    expect(validateConfirmPassword('secret1', 'secret1')).toBeUndefined();
    expect(validateConfirmPassword('secret1', 'secret2')).toBe('Passwords do not match.');
  });

  it('requires a 10 digit student ID', () => {
    expect(validateStudentId('2023123456')).toBeUndefined();
    expect(validateStudentId('20231')).toBe('Student ID must be exactly 10 digits.');
    expect(validateStudentId('')).toBe('Student ID is required.');
  });

  it('requires a topic of at least 5 characters', () => {
    expect(validateTopic('loops')).toBeUndefined();
    expect(validateTopic('loop')).toBe('Topic must be at least 5 characters.');
  });

  it('requires a full name', () => {
    expect(validateFullName('Ana Cruz')).toBeUndefined();
    expect(validateFullName('')).toBe('Full name is required.');
  });
});
