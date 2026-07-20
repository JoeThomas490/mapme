# mapme

A lightweight `<mapme-map>` web component that renders an SVG world map and highlights countries with specified codes.

Built for personal website to highlight countries I've travelled to.

## Install

```bash
npm install mapme
```

For local development in this repo:

```bash
npm install
npm run demo:watch
```

Link from another project via `file:` or workspace:

```json
{
  "dependencies": {
    "mapme": "file:../mapme"
  }
}
```

## Usage

### HTML

```html
<mapme-map visited='["US","GB","JP"]' theme="dark"></mapme-map>

<script type="module">
  import "mapme";
</script>
```

### JavaScript

```js
import "mapme";

const map = document.querySelector("mapme-map");
map.visited = ["US", "GB", "FR"];
```

### Astro

```astro
---
import visitedCountries from "../config/visited-countries.json";
---

<mapme-map visited={JSON.stringify(visitedCountries)} theme="dark"></mapme-map>

<script>
  import "mapme";
</script>
```

## Configuration

Pass visited countries as a JSON array of [ISO 3166-1 alpha-2](https://en.wikipedia.org/wiki/ISO_3166-1_alpha-2) codes via the `visited` attribute or property.

Edit `config/visited-countries.json` in this repo. Unknown or invalid codes are filtered out at runtime with a `console.warn`.

## Events

Click a country to receive a `mapme:country-click` event:

```js
map.addEventListener("mapme:country-click", (event) => {
  const { code, visited } = event.detail;
  console.log(code, visited);
});
```

## Theming

Set CSS custom properties on the host element:

| Variable               | Default (light) | Description            |
| ---------------------- | --------------- | ---------------------- |
| `--mapme-fill`         | `#d4d4d8`       | Unvisited country fill |
| `--mapme-visited-fill` | `#3b82f6`       | Visited country fill   |
| `--mapme-stroke`       | `#ffffff`       | Country border         |
| `--mapme-hover-fill`   | `#93c5fd`       | Hover/focus fill       |

Use `theme="light"` or `theme="dark"` to override `prefers-color-scheme` defaults.

```html
<mapme-map theme="dark" style="--mapme-visited-fill: #22c55e;"></mapme-map>
```

## Development

```bash
npm run demo         # Astro demo (one-off build + dev)
npm run demo:watch   # Rebuild mapme on src changes + Astro dev
npm test             # Vitest
npm run build        # Library build → dist/
npm run lint
```

## Map data attribution

Country SVG paths © 2017 [Simplemaps.com](https://simplemaps.com), used under the [Simplemaps SVG Library License](https://simplemaps.com/resources/svg-license).

## License

MIT
