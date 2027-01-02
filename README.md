# Signal ÉcoGaz Card

<!-- ha-marketplace:exclude-start -->
[![Marketplace](https://img.shields.io/badge/Marketplace-Custom-41BDF5.svg)](https://www.home-assistant.io/integrations/marketplace/)
[![HACS Validation](https://github.com/homeassistant-fr-ecosystem/signal-ecogaz-card/actions/workflows/ci.yml/badge.svg)](https://github.com/homeassistant-fr-ecosystem/signal-ecogaz-card/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/homeassistant-fr-ecosystem/signal-ecogaz-card)](https://github.com/homeassistant-fr-ecosystem/signal-ecogaz-card/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://github.com/homeassistant-fr-ecosystem/signal-ecogaz-card/blob/main/LICENSE)
<!-- ha-marketplace:exclude-end -->

<p align="center">
  <img src="screenshots/signal-ecogaz-card.light.png" alt="Signal ÉcoGaz Card" width="400">
</p>

<p align="center">💛 <b>Free and open source.</b> Support this project with a <a href="https://github.com/homeassistant-fr-ecosystem/signal-ecogaz-card">star on GitHub ⭐</a></p>

[![Open your Home Assistant instance and open a repository inside the Marketplace.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=homeassistant-fr-ecosystem&repository=signal-ecogaz-card&category=plugin)

A Lovelace card for the Home Assistant integration
[signal_ecogaz](https://github.com/kamaradclimber/signal_ecogaz): it shows the RTE ÉcoGaz signal (gas supply risk level) day by day, from today to D+4.

| Card | Type | What it shows |
|---|---|---|
| Signal ÉcoGaz Card | `custom:signal-ecogaz-card` | RTE gas supply risk level per forecast day, colour-coded, clickable, compact mode |

## Features

- **One tile per forecast day**: today, tomorrow, D+2, D+3, D+4.
- **Colour-coded level**: green / amber / orange / red, using Home Assistant theme colours.
- **Clickable tiles**: open the entity's more-info dialog.
- **Compact mode**: show only today's level on a single line.
- **Visual editor**: configure entities, title, labels and compact mode from the UI.
- **Robust**: missing or unavailable entities are shown gracefully.
- **Multilingual**: English (`en`) and French (`fr`), following your Home Assistant language.

## Supported integrations

| Integration | What the card shows |
|:---:|---|---|
| [signal_ecogaz](https://github.com/kamaradclimber/signal_ecogaz) | The RTE ÉcoGaz forecast sensors (risk level per day) |
| [RTE ÉcoGaz](https://www.rte-france.com/) | The official French gas supply risk signal |

## Prerequisites

- Home Assistant with the [signal_ecogaz](https://github.com/kamaradclimber/signal_ecogaz) integration installed and configured.
- The five forecast entities (`sensor.signal_ecogaz_level_in_*_days`) created by the integration.

## Installation

### Via HACS (recommended)

[![Add to Home Assistant](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=homeassistant-fr-ecosystem&repository=signal-ecogaz-card&category=plugin)

1. HACS → **Dashboards** → ⋮ → **Custom repositories**.
2. Add `https://github.com/homeassistant-fr-ecosystem/signal-ecogaz-card` with category **Lovelace / Dashboard**.
3. Search for **Signal ÉcoGaz Card** and install it.
4. The resource is added automatically. Otherwise, add it manually:
   `/hacsfiles/signal-ecogaz-card/signal-ecogaz-card.js`, type **JavaScript module**.

### Manual installation

1. Copy `dist/signal-ecogaz-card.js` into `<config>/www/`.
2. Settings → **Dashboards** → ⋮ → **Resources** → **Add**:
   URL `/local/signal-ecogaz-card.js`, type **JavaScript module**.
3. Reload the page (Ctrl+F5).

## Adding to a dashboard

### Visual UI editor (recommended)

1. Open your dashboard and click ⋮ → **Edit dashboard**.
2. Click **+ ADD CARD**.
3. Scroll to the **Custom** section and select **Signal ÉcoGaz Card**.
4. Pick the entities you want (by default all five forecast sensors) and set the options you want (title, labels, compact mode, language).
5. Click **SAVE**.

### YAML configuration

Alternatively, add the card directly in the dashboard's YAML editor:

```yaml
type: custom:signal-ecogaz-card
entities:
  - sensor.signal_ecogaz_level_in_0_days
  - sensor.signal_ecogaz_level_in_1_days
  - sensor.signal_ecogaz_level_in_2_days
  - sensor.signal_ecogaz_level_in_3_days
  - sensor.signal_ecogaz_level_in_4_days
title: Signal ÉcoGaz
```

## Configuration

### Minimal

```yaml
type: custom:signal-ecogaz-card
```

### Full options

```yaml
type: custom:signal-ecogaz-card
title: Signal ÉcoGaz
entities:
  - sensor.signal_ecogaz_level_in_0_days
  - sensor.signal_ecogaz_level_in_1_days
  - sensor.signal_ecogaz_level_in_2_days
  - sensor.signal_ecogaz_level_in_3_days
  - sensor.signal_ecogaz_level_in_4_days
show_labels: true
compact: false
language: fr
```

### Options reference

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `type` | `string` | **Required** | `custom:signal-ecogaz-card` |
| `entities` | `string[]` | all five sensors | The `signal_ecogaz` sensor entities to display. |
| `title` | `string` | "Signal ÉcoGaz" | Title shown at the top of the card. |
| `show_labels` | `bool` | `true` | Show the full text label under each level. |
| `compact` | `bool` | `false` | Show only today's level on a single line. |
| `language` | `string` | HA locale | Force the card language (`en`, `fr`). |

## Screenshots

| Light theme | Dark theme | Compact mode |
|---|---|---|
| <img src="screenshots/signal-ecogaz-card.light.png" alt="Light theme" width="400"> | Coming soon | Coming soon |

*More screenshots (dark theme, compact mode) will be added in an upcoming release.*

## How it works

- **Data source**: the card reads the forecast sensors exposed by the [signal_ecogaz](https://github.com/kamaradclimber/signal_ecogaz) integration, which pulls the official RTE ÉcoGaz gas supply risk signal.
- **Levels**: each forecast day is displayed with a colour-coded level (green / amber / orange / red) matching the RTE risk level.
- **Missing data**: if an entity is unavailable or missing, the corresponding tile is shown gracefully instead of breaking the card.
- **Click**: tapping a tile opens the entity's more-info dialog in Home Assistant.

## Development

```bash
npm install
npm run build     # produces dist/signal-ecogaz-card.js
npm test          # unit tests (Vitest)
npm run typecheck # TypeScript check
npm run lint      # ESLint (src and test)
npm run watch     # continuous build
```

During development, point the Lovelace resource at `dist/signal-ecogaz-card.js`.

### Releasing

1. Bump `version` in `package.json` and run `npm install` so that `package-lock.json` follows.
2. Add a `## <version> - <date>` section at the top of [CHANGELOG.md](CHANGELOG.md).
3. Merge to `main`, then create a GitHub release. The built file `dist/signal-ecogaz-card.js` is served by HACS from the release assets.

## Translations

The card's texts follow the language of Home Assistant. Currently supported:

| Language | Code |
|---|---|
| English | `en` |
| Français | `fr` |

Contributions for additional languages are welcome!

## Credits

- [signal_ecogaz](https://github.com/kamaradclimber/signal_ecogaz) by kamaradclimber — the integration providing the RTE ÉcoGaz sensors.
- [RTE ÉcoGaz](https://www.rte-france.com/) — the official French gas supply risk signal.

This project is not affiliated with or endorsed by RTE or the signal_ecogaz authors.

## License

[MIT](https://github.com/homeassistant-fr-ecosystem/signal-ecogaz-card/blob/main/LICENSE)

## Support

If you find this project useful, you can support its development:

- Open a [GitHub issue](https://github.com/homeassistant-fr-ecosystem/signal-ecogaz-card/issues) for bugs or feature requests.
- Start a [GitHub discussion](https://github.com/homeassistant-fr-ecosystem/signal-ecogaz-card/discussions) for questions.
- Give the repository a ⭐ on GitHub.
