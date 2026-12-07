import { describe, expect, test } from 'vitest';
import { pickLanguage, localize } from '../src/localize';
import { dayLabelKey } from '../src/const';

describe('pickLanguage', () => {
  test('parses a locale with region to its base language', () => {
    expect(
      pickLanguage({ language: 'en', locale: { language: 'fr-FR' } }),
    ).toBe('fr');
  });

  test('falls back to hass.language when locale is missing', () => {
    expect(pickLanguage({ language: 'fr' } as never)).toBe('fr');
  });

  test('honours an explicit override', () => {
    expect(
      pickLanguage({ language: 'fr' } as never, 'en'),
    ).toBe('en');
  });

  test('maps an unsupported language to English', () => {
    expect(pickLanguage({ language: 'en', locale: { language: 'de-DE' } })).toBe('en');
  });

  test('defaults to English when nothing is provided', () => {
    expect(pickLanguage()).toBe('en');
  });
});

describe('localize', () => {
  test('returns the translated value for a known key', () => {
    expect(localize('fr', 'level.normal')).toBe('Normale');
  });

  test('returns the key when missing from both dictionaries', () => {
    expect(localize('fr', 'does.not.exist' as never)).toBe('does.not.exist');
  });

  test('interpolates {name} parameters', () => {
    expect(localize('en', 'card.default_title')).toBe('Signal ÉcoGaz');
  });

  test('returns the key unchanged when no params are given', () => {
    expect(localize('en', 'does.not.exist' as never)).toBe('does.not.exist');
  });
});

describe('dayLabelKey', () => {
  test('returns the label for each in-range index', () => {
    expect(dayLabelKey(0)).toBe('day.today');
    expect(dayLabelKey(1)).toBe('day.tomorrow');
    expect(dayLabelKey(4)).toBe('day.in_four_days');
  });

  test('returns the unknown-day label for out-of-range indexes', () => {
    expect(dayLabelKey(99)).toBe('day.unknown_day');
    expect(dayLabelKey(-1)).toBe('day.unknown_day');
  });
});
