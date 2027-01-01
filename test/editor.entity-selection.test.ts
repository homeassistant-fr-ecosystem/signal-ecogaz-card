import { afterEach, describe, expect, test } from 'vitest';
import { SignalEcogazCardEditor } from '../src/signal-ecogaz-card-editor';
import type { HassEntity, HomeAssistant, SignalEcogazCardConfig } from '../src/types';

function makeHass(entities: Record<string, HassEntity>): HomeAssistant {
  return {
    states: entities,
    language: 'fr',
    callService: async () => undefined,
  } as HomeAssistant;
}

const ecogazStates: Record<string, HassEntity> = {
  'sensor.signal_ecogaz_level_in_0_days': {
    entity_id: 'sensor.signal_ecogaz_level_in_0_days',
    state: '1',
    attributes: { friendly_name: 'Signal ÉcoGaz aujourd\u2019hui', indice_de_couleur: 1 },
    last_changed: '',
    last_updated: '',
  },
  'sensor.signal_ecogaz_level_in_1_days': {
    entity_id: 'sensor.signal_ecogaz_level_in_1_days',
    state: '2',
    attributes: { friendly_name: 'Signal ÉcoGaz demain', indice_de_couleur: 2 },
    last_changed: '',
    last_updated: '',
  },
  'sensor.other_entity': {
    entity_id: 'sensor.other_entity',
    state: 'on',
    attributes: {},
    last_changed: '',
    last_updated: '',
  },
};

const TODAY = 'sensor.signal_ecogaz_level_in_0_days';
const TOMORROW = 'sensor.signal_ecogaz_level_in_1_days';

/** Mimics the Home Assistant dashboard host: persists config-changed back into the editor. */
function bindHost(editor: SignalEcogazCardEditor): void {
  editor.addEventListener('config-changed', (ev) => {
    editor.setConfig((ev as CustomEvent).detail.config as never);
  });
}

async function setupEditor(
  configEntities: string[],
  hassStates: Record<string, HassEntity> = ecogazStates,
): Promise<SignalEcogazCardEditor> {
  const editor = new SignalEcogazCardEditor();
  editor.hass = makeHass(hassStates);
  editor.setConfig({ entities: configEntities });
  bindHost(editor);
  document.body.appendChild(editor);
  await editor.updateComplete;
  return editor;
}

function entityCheckboxes(editor: SignalEcogazCardEditor): HTMLInputElement[] {
  return Array.from(
    editor.shadowRoot!.querySelectorAll<HTMLInputElement>('[id^="entity-sensor"]'),
  ).sort((a, b) => a.id.localeCompare(b.id));
}

function boxFor(editor: SignalEcogazCardEditor, entityId: string): HTMLInputElement {
  return editor.shadowRoot!.querySelector<HTMLInputElement>(
    `[id="entity-${entityId.replace(/\./g, '__')}"]`,
  )!;
}

describe('editor entity selection', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  test('lists only signal_ecogaz entities as checkboxes', async () => {
    const editor = await setupEditor([TODAY]);

    const boxes = entityCheckboxes(editor);
    expect(boxes).toHaveLength(2); // only the two signal_ecogaz sensors
    expect(boxes[0].id).toBe('entity-sensor__signal_ecogaz_level_in_0_days');
    expect(boxes[1].id).toBe('entity-sensor__signal_ecogaz_level_in_1_days');
    expect(boxes[0].checked).toBe(true); // configured entity is checked
    expect(boxes[1].checked).toBe(false);

    // Each entity input has a matching label
    for (const box of boxes) {
      const label = editor.shadowRoot!.querySelector(`label[for="${box.id}"]`);
      expect(label).not.toBeNull();
    }
  });

  test('toggling a checkbox dispatches config-changed with updated entities', async () => {
    const editor = await setupEditor([TODAY]);

    const events: SignalEcogazCardConfig[] = [];
    editor.addEventListener('config-changed', (ev) => {
      events.push((ev as CustomEvent<{ config: SignalEcogazCardConfig }>).detail.config);
    });

    // Check tomorrow's entity via its label
    boxFor(editor, TOMORROW).click();
    await editor.updateComplete;

    expect(events.length).toBe(1);
    expect(events[0].entities).toEqual([TODAY, TOMORROW]);
  });

  test('unchecking the last configured entity resets to the default', async () => {
    const editor = await setupEditor([TODAY, TOMORROW]);

    const events: SignalEcogazCardConfig[] = [];
    editor.addEventListener('config-changed', (ev) => {
      events.push((ev as CustomEvent<{ config: SignalEcogazCardConfig }>).detail.config);
    });

    // Remove tomorrow's entity
    boxFor(editor, TOMORROW).click();
    await editor.updateComplete;
    expect(events[events.length - 1].entities).toEqual([TODAY]);

    // Remove the last remaining entity -> should reset to default
    boxFor(editor, TODAY).click();
    await editor.updateComplete;
    expect(events[events.length - 1].entities).toEqual([TODAY]);
  });

  test('renders no entity checkboxes when hass is not set', async () => {
    const editor = new SignalEcogazCardEditor();
    editor.setConfig({ entities: [TODAY] });
    document.body.appendChild(editor);
    await editor.updateComplete;

    expect(entityCheckboxes(editor)).toHaveLength(0);
    document.body.innerHTML = '';
  });
});
