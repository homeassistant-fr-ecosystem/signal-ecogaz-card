import { describe, expect, expectTypeOf, test } from 'vitest';
import { SignalEcogazCard } from '../src/signal-ecogaz-card';
import { SignalEcogazCardEditor } from '../src/signal-ecogaz-card-editor';
import type { HomeAssistant, SignalEcogazCardConfig } from '../src/types';

describe('SignalEcogazCard typing', () => {
  test('provides stub config and config element statics', () => {
    const stub = SignalEcogazCard.getStubConfig();
    expect(stub.entities).toEqual(['sensor.signal_ecogaz_level_in_0_days']);
    expect(stub.show_labels).toBe(true);
    expect(stub.compact).toBe(false);
    expect(SignalEcogazCard.getConfigElement().tagName).toBe(
      'SIGNAL-ECOGAZ-CARD-EDITOR',
    );
  });

  test('exposes the expected public interface', () => {
    const card = new SignalEcogazCard();
    card.setConfig({ entities: ['sensor.signal_ecogaz_level_in_0_days'] });
    expect(card).toBeInstanceOf(SignalEcogazCard);
    expect(card.getCardSize()).toBe(6);
    expectTypeOf(card.hass).toEqualTypeOf<HomeAssistant>();
    expectTypeOf(card.setConfig).parameter(0).toEqualTypeOf<SignalEcogazCardConfig>();
    expectTypeOf(card.getCardSize()).toEqualTypeOf<number>();
    expectTypeOf(card.getGridOptions()).toEqualTypeOf<{ columns: number }>();
  });

  test('editor is constructible and typed', () => {
    const editor = new SignalEcogazCardEditor();
    expect(editor).toBeInstanceOf(SignalEcogazCardEditor);
    expectTypeOf(editor.setConfig).parameter(0).toEqualTypeOf<SignalEcogazCardConfig>();
    expectTypeOf(editor.setConfig).returns.toBeVoid();
  });
});
