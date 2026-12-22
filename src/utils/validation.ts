/**
 * Pure form validators. Each one returns a friendly message, or undefined when
 * the value is valid, so screens can show the message under the field.
 */

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const STUDENT_ID_PATTERN = /^[0-9]{10}$/;

export const MIN_PASSWORD_LENGTH = 6;
export const STUDENT_ID_LENGTH = 10;
export const MIN_TOPIC_LENGTH = 5;
export const MIN_NAME_LENGTH = 3;

export function isValidEmail(value: string): boolean {
  return EMAIL_PATTERN.test(value.trim());
}

export function validateRequired(value: string, label: string): string | undefined {
  return value.trim().length === 0 ? `${label} is required.` : undefined;
}

export function validateEmail(value: string): string | undefined {
  if (value.trim().length === 0) {
    return 'Email is required.';
  }

  return isValidEmail(value) ? undefined : 'Enter a valid email, like juan@ustp.edu.ph.';
}

export function validatePassword(value: string): string | undefined {
  if (value.length === 0) {
    return 'Password is required.';
  }

  return value.length < MIN_PASSWORD_LENGTH
    ? `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`
    : undefined;
}

export function validateConfirmPassword(
  password: string,
  confirmPassword: string,
): string | undefined {
  if (confirmPassword.length === 0) {
    return 'Confirm your password.';
  }

  return password === confirmPassword ? undefined : 'Passwords do not match.';
}

export function validateFullName(value: string): string | undefined {
  if (value.trim().length === 0) {
    return 'Full name is required.';
  }

  return value.trim().length < MIN_NAME_LENGTH
    ? `Full name must be at least ${MIN_NAME_LENGTH} characters.`
    : undefined;
}

export function validateStudentId(value: string): string | undefined {
  const trimmed = value.trim();

  if (trimmed.length === 0) {
    return 'Student ID is required.';
  }

  return STUDENT_ID_PATTERN.test(trimmed)
    ? undefined
    : `Student ID must be exactly ${STUDENT_ID_LENGTH} digits.`;
}

export function validateTopic(value: string): string | undefined {
  const trimmed = value.trim();

  if (trimmed.length === 0) {
    return 'Topic is required.';
  }

  return trimmed.length < MIN_TOPIC_LENGTH
    ? `Topic must be at least ${MIN_TOPIC_LENGTH} characters.`
    : undefined;
}

export function validateOptionalText(value: string, label: string): string | undefined {
  if (value.trim().length === 0) {
    return undefined;
  }

  return value.trim().length < 2 ? `${label} is too short.` : undefined;
}

/** True when the object has no defined values, i.e. the form has no errors. */
export function hasNoErrors<T extends Record<string, string | undefined>>(errors: T): boolean {
  return Object.values(errors).every((value) => value === undefined);
}
