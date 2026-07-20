# Visited World Map Web Component ("mapme")

## Decisions locked in
- **Implementation**: Vanilla Custom Elements API (`customElements.define`), zero runtime framework dependency.
- **Map geometry**: Static, pre-built SVG paths tagged by ISO 3166-1 alpha-2 codes, embedded as data — no d3/topojson at runtime.
- **Config format**: JSON file with an array of ISO alpha-2 codes.
- **Distribution**: Design the package so it works either as a local `file:`/workspace link *or* a future published npm package — no hard-coded assumption either way.

## Map data source
Country SVG paths are vendored statically in `src/map-data.ts` as `{ code, path }[]` keyed by ISO alpha-2 code (Robinson projection, `viewBox="0 0 2000 1001"`). Map paths © 2017 [Simplemaps.com](https://simplemaps.com), used under the [Simplemaps SVG Library License](https://simplemaps.com/resources/svg-license).

## Project structure
```
mapme/
├── package.json                  # name: "mapme", exports map, MIT license
├── tsconfig.json
├── vite.config.ts                # library build mode
├── src/
│   ├── mapme-map.ts              # MapmeMapElement class + customElements.define
│   ├── map-data.ts               # static { code, path }[] country SVG paths
│   ├── countries.ts              # ISO alpha-2 -> country name lookup (for tooltips/validation)
│   ├── mapme.css                 # shadow DOM styles (inlined at build time)
│   └── index.ts                  # public entry: side-effect registration export
├── scripts/
│   └── validate-config.mjs      # validates config/visited-countries.json for CI
├── config/
│   └── visited-countries.json   # <-- the file you edit to add/remove countries
├── demo/                         # Astro app used for local dev/visual testing
│   └── src/pages/index.astro
├── tests/
│   ├── countries.test.ts
│   └── mapme-map.test.ts
└── .github/workflows/ci.yml
```

## Public API shape
- `import 'mapme'` (or `mapme/element`) registers `<mapme-map>` as a side effect.
- Attribute/property: `visited` — accepts a JSON array string of ISO alpha-2 codes (e.g. `visited='["US","GB","JP"]'`) or a JS property `el.visited = ["US","GB"]`.
- Consumer owns the JSON config file and passes it in; `mapme` itself stays generic and doesn't assume a config file location. Editing "add/remove a country" is just editing that JSON array.
- CSS custom properties for theming: `--mapme-fill`, `--mapme-visited-fill`, `--mapme-stroke`, `--mapme-hover-fill`, etc., all set on the host and inherited into shadow DOM styles.
- `CustomEvent('mapme:country-click', { detail: { code, visited } })` dispatched on interaction.

### Astro usage (target ergonomics)
```astro
---
import visitedCountries from '../config/visited-countries.json';
---
<mapme-map visited={JSON.stringify(visitedCountries)}></mapme-map>

<script>
  import 'mapme';
</script>
```
This matches Astro's documented pattern for client-side Custom Elements: the frontmatter import is build-time data only, the `<script>` tag is what registers the element in the browser.

## Incremental stages

1. **Scaffolding** — `npm init`, TypeScript, Vite (library mode), ESLint/Prettier, `.gitignore`, MIT license, initial commit.
2. **Map data** — vendor static `{code, path}[]` into `src/map-data.ts` with attribution comment; verify path count (~211).
3. **Core custom element skeleton** — `MapmeMapElement extends HTMLElement`, shadow DOM, renders the SVG from vendored path data with base fill/stroke, no interactivity yet. Registers via `customElements.define('mapme-map', MapmeMapElement)`.
4. **Config-driven highlighting** — implement `visited` attribute/property (`observedAttributes`, `attributeChangedCallback`), parse ISO codes, apply a `.visited` class (or `fill`) to matching `<path>` elements by `id`/`data-code`. Add `config/visited-countries.json` + wire it into the demo.
5. **Styling & theming API** — expose CSS custom properties for base/visited/hover/stroke colors with sensible defaults; support light/dark via `prefers-color-scheme` or a `theme` attribute; document the CSS variable contract.
6. **Interactivity & accessibility** — hover/focus tooltip showing country name + visited status (from `src/countries.ts` lookup), keyboard navigation between paths (`tabindex`, arrow keys), `role="img"`/`aria-label` per country, dispatch `mapme:country-click`.
7. **Validation & DX** — validate `visited` codes against the known ISO list at runtime (`console.warn` on unknown codes, e.g. typo'd code), add a small JSON Schema or Zod check usable in a `validate-config` npm script for CI.
8. **Build & packaging** — Vite lib build producing ESM output + `.d.ts` via `vite-plugin-dts`, correct `package.json` `exports`/`types`/`sideEffects: false` (except the registration entry), verify tree-shaking doesn't break `customElements.define` side effect.
9. **Astro demo integration** — `demo/` Astro project linked via workspace/`file:` dependency, page showing the map fed from `config/visited-countries.json`, used as the manual QA environment for every stage above (revisit after stage 3 once something is visible).
10. **Testing & CI** — Vitest unit tests for config/country validation logic and attribute parsing; a jsdom or Playwright smoke test that mounts `<mapme-map>` and asserts visited paths get the right class; GitHub Actions workflow running lint + test + build on push.
11. **Docs & publish readiness** — README with install/usage examples (raw HTML + Astro), CSS variable reference table; leave actual `npm publish` for later since distribution channel is still undecided, but keep `package.json` metadata (name, license, exports, files) publish-ready.

## Open items to confirm before/while building
- Exact custom element tag name: proposing `<mapme-map>`.
- Whether the demo Astro app lives in this same repo (as above) or a separate throwaway — proposing same repo under `demo/` for simplicity since it's the only consumer during development.
