import { CompactNumberPipe } from './compact-number.pipe';
import { TimeAgoPipe, timeAgo } from './time-ago.pipe';

describe('CompactNumberPipe', () => {
  const pipe = new CompactNumberPipe();

  it('shortens large numbers', () => {
    expect(pipe.transform(999)).toBe('999');
    expect(pipe.transform(1234)).toBe('1.2K');
    expect(pipe.transform(2_500_000)).toBe('2.5M');
  });

  it('treats missing values as zero', () => {
    expect(pipe.transform(undefined)).toBe('0');
    expect(pipe.transform(null)).toBe('0');
  });
});

describe('timeAgo', () => {
  const now = Date.parse('2026-12-10T12:00:00Z');

  it('describes past times in the largest sensible unit', () => {
    expect(timeAgo('2026-12-08T12:00:00Z', now)).toBe('2 days ago');
    expect(timeAgo('2026-12-10T09:00:00Z', now)).toBe('3 hours ago');
    expect(timeAgo('2026-12-09T11:00:00Z', now)).toBe('yesterday');
    expect(timeAgo('2024-12-10T12:00:00Z', now)).toBe('2 years ago');
  });

  it('says "just now" for very recent times', () => {
    expect(timeAgo('2026-12-10T11:59:40Z', now)).toBe('just now');
  });

  it('returns an empty string for invalid dates', () => {
    expect(timeAgo('not a date', now)).toBe('');
    expect(new TimeAgoPipe().transform(undefined)).toBe('');
  });
});
