import { FormControl } from '@angular/forms';
import { githubUsernameValidator, normalizeUsername } from './validators';

function validate(value: string) {
  return githubUsernameValidator(new FormControl(value));
}

describe('githubUsernameValidator', () => {
  it.each(['octocat', 'a', 'Mona-Lisa', 'user123', '@octocat', '  octocat  '])(
    'accepts %j',
    (value) => expect(validate(value)).toBeNull(),
  );

  it('requires a value', () => {
    expect(validate('')).toEqual({ required: true });
    expect(validate('   ')).toEqual({ required: true });
  });

  it.each(['-leading', 'trailing-', 'double--hyphen', 'has space', 'under_score', 'a'.repeat(40)])(
    'rejects %j',
    (value) => expect(validate(value)).toEqual({ username: true }),
  );
});

describe('normalizeUsername', () => {
  it('trims spaces and a leading @', () => {
    expect(normalizeUsername('  @octocat ')).toBe('octocat');
  });
});
