import { ValidationErrors, ValidatorFn } from '@angular/forms';

/** GitHub rule: letters, digits and single hyphens, no leading/trailing hyphen, max 39 chars. */
export const GITHUB_USERNAME = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i;

/** Accepts "@torvalds" as well as "torvalds" and ignores surrounding spaces. */
export function normalizeUsername(raw: string): string {
  return raw.trim().replace(/^@/, '');
}

export const githubUsernameValidator: ValidatorFn = (control): ValidationErrors | null => {
  const value = normalizeUsername(String(control.value ?? ''));
  if (!value) {
    return { required: true };
  }
  return GITHUB_USERNAME.test(value) ? null : { username: true };
};
