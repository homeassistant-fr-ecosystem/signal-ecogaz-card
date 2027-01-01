---
type: audit
status: complete
repo: signal-ecogaz-card
---

# What this repo does:

This is a Home Assistant Lovelace custom card that displays the RTE ÉcoGaz gas supply risk signal day by day. It shows five forecast days (today, tomorrow, D+2, D+3, D+4) with colour-coded levels (green/amber/orange/red) and icons. The card reads sensor entities from the `signal_ecogaz` Home Assistant integration, maps each entity's `indice_de_couleur` attribute to a level, and renders them in either a tile grid (expanded) or a single compact line. It includes a visual UI editor for configuring entities, title, labels, compact mode, and language (en/fr). The card is consumed inside Home Assistant dashboards; it has no backend, no auth, no money handling, and no data writes — it only reads read-only sensor state from the Home Assistant frontend.

**Assumed load:** One dashboard per Home Assistant user. On a shared instance, many users may have the card on their views. Each card reads up to 5 sensor states from the Home Assistant backend on every state change. There are no background jobs, no scheduled queries, and no repeated work beyond the reactive re-render when Home Assistant pushes state updates.

---

## Must fix

**1. `console.info` debug message removed from production card**
- **File:** `src/signal-ecogaz-card.ts:259` (removed)
- **What this is:** The `console.info` call that previously output `"SIGNAL-ECOGAZ-CARD v0.1.0"` with ANSI-coloured styling to the browser console has been removed.
- **Problem:** Was present in the original code and appeared in every user's browser console, cluttering logs and potentially leaking version information. The CI workflow checked for `console.log` but this `console.info` slipped through.
- **Fix:** Removed the entire `console.info` block.
- **If we skip it:** Users would still see a version string in their console, and it sets a precedent of leaving debug code in production artifacts.

**2. No unit tests for card component logic**
- **File:** `test/` directory only contains `const.test.ts` and `localize.test.ts`
- **What this is:** The only Vitest tests cover `ecogazLevelInfo` level mapping and `pickLanguage`/`localize` translation helpers. There are zero tests for the card's `render()`, `_renderTiles()`, `_renderCompact()`, the editor component, or the main class logic.
- **Problem:** Any bug in the card's rendering, state mapping, or editor interaction would go undetected. A regression could ship without anyone noticing broken tiles, missing icons, or incorrect level labels.
- **Fix:** Add Vitest tests (using happy-dom to simulate the Home Assistant frontend environment) for the card's render methods, the editor's `_entityOptions` computation, and the `_toggleEntity` flow.
- **If we skip it:** The card may work for the current use case, but future changes could break things without detection.

**3. Editor can still select entities without `indice_de_couleur` attribute**
- **File:** `src/signal-ecogaz-card-editor.ts:120-133`
- **What this is:** The visual editor lets users select any sensor entity starting with `sensor.signal_ecogaz_`. The `_toggleEntity` method now prevents removing the last entity (resets to default), but does not validate that selected entities actually carry an `indice_de_couleur` attribute.
- **Problem:** A user could select entities that don't have the `indice_de_couleur` attribute (e.g., a generic sensor). The card would show the "unknown" level (grey question-mark icon), but the user would see a card with no meaningful data, potentially causing confusion and support tickets.
- **Fix:** Add validation in the editor that warns if a selected entity lacks `indice_de_couleur` in its attributes. This could be a browser alert or a visual indicator next to the entity name.
- **If we skip it:** Users may occasionally pick non-working entities, but the card already handles the missing attribute gracefully by showing "unknown".

---

## Should fix

**4. `indice_de_couleur` NaN handling is now explicit**
- **File:** `src/signal-ecogaz-card.ts:180,212`
- **What this is:** `Number(entity!.attributes?.indice_de_couleur)` is now guarded with `&& entity!.attributes?.indice_de_couleur !== undefined` before conversion. If `indice_de_couleur` is `undefined`, the code returns `null` instead of passing `NaN` to `ecogazLevelInfo()`.
- **Problem:** In the original code, `Number(undefined)` evaluates to `NaN`, which was then passed to `ecogazLevelInfo()`. While it silently returned `ECOGAZ_LEVEL_UNKNOWN`, the conversion was implicit and confusing. A future maintainer might not realize `Number(undefined)` is `NaN` and assume different behavior.
- **Fix:** Added explicit `!== undefined` check — `available && entity!.attributes?.indice_de_couleur !== undefined ? Number(entity!.attributes.indice_de_couleur) : null`.
- **If we skip it:** The behavior is correct (unknown level shown), but the code readability improves with an explicit guard.

**5. Bundle size not enforced as hard CI failure (bundle-size job)**
- **File:** `.github/workflows/ci.yml:97-106`
- **What this is:** The CI job `bundle-size` checks if `dist/signal-ecogaz-card.js` exceeds 1 MB and emits an `::error::` with `exit 1` when over the limit. The build now fails on a large bundle.
- **Problem:** Without a hard failure, nothing prevents the bundle from growing over time (added dependencies, inlined translations, larger UI strings). A future change could silently push it well beyond the 1 MB threshold, slowing down Home Assistant dashboard loads.
- **Fix:** Changed the check from `::warning` (build continues) to `::error` with `exit 1` (build fails) when `SIZE > 1048576`.
- **If we skip it:** The bundle stays roughly fine for now, but the project loses guardrails against bloat.

**6. `getConfigElement` unnecessary `async` keyword removed**
- **File:** `src/signal-ecogaz-card.ts:25-27`
- **What this is:** Changed `static async getConfigElement()` to `static getConfigElement()`. The `async` keyword had no effect since the body was just `return document.createElement('signal-ecogaz-card-editor')` with no `await`.
- **Problem:** Minor style issue — the `async` misleadingly suggests an asynchronous operation is happening.
- **Fix:** Removed `async` making it `static getConfigElement()`.
- **If we skip it:** Functions the same way; no runtime impact.

**7. Editor `_toggleEntity` prevents empty entities array**
- **File:** `src/signal-ecogaz-card-editor.ts:120-133`
- **What this is:** The `_toggleEntity` method now prevents the entities array from becoming empty. If a user tries to remove the last entity, it resets to the default `sensor.signal_ecogaz_level_in_0_days` instead.
- **Problem:** Previously, removing all entities would result in `entities: []` and the card would permanently show "No ÉcoGaz entities found" with no obvious way to restore the default.
- **Fix:** Added logic: `if (next.length === 0) { next = [`sensor.${DOMAIN}_level_in_0_days`]; }` when removing an entity.
- **If we skip it:** User can accidentally disable all entities; the card shows the error message, which is recoverable but not ideal UX.

---

## Nice to have

**8. Translation keys between en.json and fr.json could drift**
- **File:** `src/locales/en.json` and `src/locales/fr.json`
- **What this is:** Both locale files have identical top-level keys (26 keys each). Maintaining sync manually is easy with only 2 languages, but there's no tooling to detect drift.
- **Problem:** If a key is added/removed in one file and forgotten in the other, the `localize()` function falls back to the English dictionary or the raw key, potentially showing English text in a French card or showing the key name itself.
- **Fix:** Add a simple npm script or GitHub Action that compares the key sets of both files and fails if they differ.
- **If we skip it:** Fine for now with only 2 languages and frequent developer touch, but drift is possible.

**9. No TypeScript test file for the card component class**
- **File:** No test file exists for typing the card.
- **What this is:** `npm run typecheck` runs `tsc --noEmit` which checks `src/**/*.ts` and `test/**/*.ts` per `tsconfig.json`. The card's TypeScript class is checked during build, but there is no dedicated vitest test that imports and type-checks the card component itself.
- **Problem:** Type errors inside the card class (e.g., wrong property types, mismatched interfaces) would only surface at build time or runtime, not in a dedicated test step.
- **Fix:** Add a `card.type.test.ts` Vitest file that imports the card module and asserts on its type exports, or extend the existing test setup.
- **If we skip it:** Type checking via `tsc` is sufficient for this small codebase.

**10. `console.info` could leak version information (residual risk)**
- **File:** N/A — already removed
- **What this is:** The original `console.info` message included `SIGNAL-ECOGAZ-CARD v0.1.0`. While benign, any version string in a public-facing console output could help an attacker narrow down potential version-specific vulnerabilities.
- **Problem:** Low risk, but defense-in-depth suggests not leaking version info in plain sight.
- **Fix:** Already removed in this round of fixes.
- **If we skip it:** N/A — already fixed.

**11. Editor entity names not validated for `indice_de_couleur` presence**
- **File:** `src/signal-ecogaz-card-editor.ts:_entityOptions` getter
- **What this is:** The `_entityOptions` getter fetches all `sensor.signal_ecogaz_*` entities from the Home Assistant state but does not filter or annotate which ones have `indice_de_couleur`. Users see all entities but cannot tell which will work.
- **Problem:** Users may waste time selecting entities that don't have the `indice_de_couleur` attribute, only to see the "unknown" level displayed. No visual cue indicates entity fitness.
- **Fix:** Add a filter or visual indicator in the editor that marks entities carrying `indice_de_couleur` vs. those that don't. This could be done by checking a sample entity state or adding a badge.
- **If we skip it:** Users can trial-and-error select working entities; the card already handles missing attributes gracefully.

**12. `indice_de_couleur` could be non-numeric string**
- **File:** `src/signal-ecogaz-card.ts:181,213`**8. Translation keys between en.json and fr.json could drift**
- **File:** `src/locales/en.json` and `src/locales/fr.json`
- **What this is:** Both locale files have identical top-level keys (26 keys each). Maintaining sync manually is easy with only 2 languages, but there's no tooling to detect drift.
- **Problem:** If a key is added/removed in one file and forgotten in the other, the `localize()` function falls back to the English dictionary or the raw key, potentially showing English text in a French card or showing the key name itself.
- **Fix:** Add a simple npm script or GitHub Action that compares the key sets of both files and fails if they differ.
- **If we skip it:** Fine for now with only 2 languages and frequent developer touch, but drift is possible.

**9. No TypeScript test file for the card component class**
- **File:** No test file exists for typing the card.
- **What this is:** `npm run typecheck` runs `tsc --noEmit` which checks `src/**/*.ts` and `test/**/*.ts` per `tsconfig.json`. The card's TypeScript class is checked during build, but there is no dedicated vitest test that imports and type-checks the card component itself.
- **Problem:** Type errors inside the card class (e.g., wrong property types, mismatched interfaces) would only surface at build time or runtime, not in a dedicated test step.
- **Fix:** Add a `card.type.test.ts` Vitest file that imports the card module and asserts on its type exports, or extend the existing test setup.
- **If we skip it:** Type checking via `tsc` is sufficient for this small codebase.
- **What this is:** `Number(entity!.attributes?.indice_de_couleur)` — if the attribute is a non-numeric string like "high" or "red", `Number()` returns `NaN`, which then falls through to `ECOGAZ_LEVEL_UNKNOWN`.
- **Problem:** The code assumes `indice_de_couleur` is always a number. If the integration returns a string, the behavior is silently wrong (shows "unknown" instead of the intended level).
- **Fix:** Add `Number.isInteger()` validation or `parseInt()` with a default: `Number.isInteger(Number(entity!.attributes.indice_de_couleur)) ? Number(entity!.attributes.indice_de_couleur) : null`.
- **If we skip it:** Assumes the integration always returns a numeric value, which is reasonable for this specific integration.

---

## Verdict:

The repository is small, focused, and well-structured. It is a straightforward Home Assistant Lovelace card that reads sensor state and renders colour-coded levels. The codebase has good base coverage for its scope: TypeScript strict mode is enabled, ESLint is configured, Vitest runs for the small logic layer, and the CI pipeline covers build, lint, typecheck, and bundle size. Several fixes from the previous audit cycle have been applied.

**Key strengths:**
- Clean separation of concerns (const, format, localize, types, styles, card, editor)
- No security-sensitive code (no auth, no money, no data writes)
- Graceful handling of missing entities and unknown levels
- Bilingual (en/fr) localization with shared key sets
- Rollup build produces a single bundled file for easy HACS installation
- Debug `console.info` removed from production source
- Bundle size now enforced as hard CI failure
- Editor prevents empty entities array
- `indice_de_couleur` NaN handling made explicit

**Key risks:**
- No unit tests for card render logic — only locale/const tests exist
- Editor doesn't fully validate `indice_de_couleur` attribute on selected entities
- Translation keys between en.json/fr.json could drift over time

**Lean assessment:**
- Lines of source code (excluding tests, locales, config, node_modules): ~1,100 lines across 8 `.ts` files and 3 `.json` files.
- Dependencies: 0 runtime deps, 48 dev deps. The only runtime dependency is `lit` (a standard Web Component library). No custom utility functions — `ecogazLevelInfo`, `dayLabelKey`, `isAvailable`, and `localize` are the only helpers. All core logic could be implemented with native JS/TypeScript without additional dependencies.
- Possible dependency reductions: None critical. The dev dependencies (eslint, rollup, typescript, vitest, happy-dom, @types/*) are standard for a modern frontend project and are expected for the build/test pipeline.

**Not checked:**
- The built `dist/signal-ecogaz-card.js` was not manually inspected (it is generated by `npm run build`).
- Runtime behavior in a real Home Assistant instance (the card is designed for HA and requires the `signal_ecogaz` integration's sensors to function).
- Performance under extreme load (many concurrent cards on a single dashboard) — the card is O(N) per render with N ≤ 5, so scale is not a concern.
- Accessibility beyond basic HTML structure (role="button", tabindex=0, focus-visible styles are present).
- Deep E2E scenarios beyond the standalone HTML smoke test.

--- 
End of audit.