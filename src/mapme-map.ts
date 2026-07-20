import { countryPaths, MAP_VIEWBOX } from "./map-data";
import { getCountryName } from "./countries";
import mapStyles from "./mapme.css?inline";
import { getCountryTooltipPosition } from "./tooltip";
import {
  applyVisitedCodeValidation,
  normalizeVisitedCodes,
  parseVisitedAttribute,
} from "./validation";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export class MapmeMapElement extends HTMLElement {
  static observedAttributes = ["visited"];

  private visitedCodes = new Set<string>();
  private focusedIndex = -1;
  private tooltipEl: HTMLDivElement | null = null;
  private mapRootEl: HTMLDivElement | null = null;
  private activeTooltipCode: string | null = null;

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }

  connectedCallback() {
    this.visitedCodes = applyVisitedCodeValidation(
      parseVisitedAttribute(this.getAttribute("visited"))
    );
    this.render();
    this.updateVisitedStateAttributes();
    this.bindEvents();
  }

  disconnectedCallback() {
    this.unbindEvents();
  }

  attributeChangedCallback(name: string) {
    if (name !== "visited") return;

    this.visitedCodes = applyVisitedCodeValidation(
      parseVisitedAttribute(this.getAttribute("visited"))
    );
    this.updateVisitedStateAttributes();
  }

  get visited(): string[] {
    return [...this.visitedCodes];
  }

  set visited(codes: string[]) {
    this.visitedCodes = applyVisitedCodeValidation(normalizeVisitedCodes(codes));
    this.updateVisitedStateAttributes();
  }

  private render() {
    if (!this.shadowRoot) return;

    const paths = countryPaths
      .map(({ code, path }, index) => {
        const visited = this.visitedCodes.has(code);
        const label = escapeHtml(this.describeCountry(code, visited));
        return `<path class="country" data-code="${code}" data-index="${index}" tabindex="-1" role="button" aria-label="${label}" d="${path}"></path>`;
      })
      .join("");

    this.shadowRoot.innerHTML = `
      <style>${mapStyles}</style>
      <div class="map-root">
        <svg viewBox="${MAP_VIEWBOX}" xmlns="http://www.w3.org/2000/svg" role="application" aria-label="Interactive world map">
          ${paths}
        </svg>
        <div id="tooltip" part="tooltip"></div>
      </div>
    `;

    this.mapRootEl = this.shadowRoot.querySelector(".map-root");
    this.tooltipEl = this.shadowRoot.querySelector("#tooltip");
  }

  private describeCountry(code: string, visited: boolean): string {
    const name = getCountryName(code);
    return visited ? `${name}, visited` : `${name}, not visited`;
  }

  private bindEvents() {
    if (!this.shadowRoot) return;

    this.shadowRoot.addEventListener("pointerover", this.onPointerOver);
    this.shadowRoot.addEventListener("pointerout", this.onPointerOut);
    this.shadowRoot.addEventListener("focusin", this.onFocusIn);
    this.shadowRoot.addEventListener("focusout", this.onFocusOut);
    this.shadowRoot.addEventListener("click", this.onClick);
  }

  private unbindEvents() {
    if (!this.shadowRoot) return;

    this.shadowRoot.removeEventListener("pointerover", this.onPointerOver);
    this.shadowRoot.removeEventListener("pointerout", this.onPointerOut);
    this.shadowRoot.removeEventListener("focusin", this.onFocusIn);
    this.shadowRoot.removeEventListener("focusout", this.onFocusOut);
    this.shadowRoot.removeEventListener("click", this.onClick);
  }

  private readonly onPointerOver = (event: Event) => {
    const path = this.pathFromEvent(event);
    if (!path) return;
    this.showTooltip(path);
  };

  private readonly onPointerOut = (event: Event) => {
    const path = this.pathFromEvent(event);
    if (path && path.dataset.code === this.activeTooltipCode) {
      this.hideTooltip();
    }
  };

  private readonly onFocusIn = (event: Event) => {
    const path = this.pathFromEvent(event);
    if (!path) return;
    const index = Number(path.dataset.index);
    if (!Number.isNaN(index)) this.focusedIndex = index;
    this.showTooltip(path);
  };

  private readonly onFocusOut = (event: Event) => {
    const related = (event as FocusEvent).relatedTarget as Node | null;
    if (related && this.shadowRoot?.contains(related)) return;
    this.hideTooltip();
  };

  private readonly onClick = (event: Event) => {
    const path = this.pathFromEvent(event);
    if (!path?.dataset.code) return;

    const code = path.dataset.code;
    const visited = this.visitedCodes.has(code);
    this.dispatchEvent(
      new CustomEvent("mapme:country-click", {
        bubbles: true,
        composed: true,
        detail: { code, visited },
      })
    );
  };

  private pathFromEvent(event: Event): SVGPathElement | null {
    const target = event.target;
    if (
      !(target instanceof SVGPathElement) ||
      !target.classList.contains("country")
    ) {
      return null;
    }
    return target;
  }

  private focusCountryAt(index: number) {
    if (!this.shadowRoot) return;

    const total = countryPaths.length;
    const wrapped = ((index % total) + total) % total;
    const path = this.shadowRoot.querySelector<SVGPathElement>(
      `[data-index="${wrapped}"]`
    );
    if (!path) return;

    this.focusedIndex = wrapped;
    this.setRovingTabIndex(path);
    path.focus();
    this.showTooltip(path);
  }

  private setRovingTabIndex(activePath: SVGPathElement) {
    if (!this.shadowRoot) return;

    for (const path of this.shadowRoot.querySelectorAll<SVGPathElement>(
      ".country"
    )) {
      path.tabIndex = path === activePath ? 0 : -1;
    }
  }

  private showTooltip(path: SVGPathElement) {
    if (!this.tooltipEl || !this.mapRootEl || !path.dataset.code) return;

    const code = path.dataset.code;
    const name = getCountryName(code);
    const position = getCountryTooltipPosition(path, this.mapRootEl);

    if (!position) return;

    this.activeTooltipCode = code;

    this.tooltipEl.textContent = name;
    this.tooltipEl.style.left = `${position.x}px`;
    this.tooltipEl.style.top = `${position.y}px`;
    this.tooltipEl.classList.add("visible");
  }

  private hideTooltip() {
    if (!this.tooltipEl) return;
    this.activeTooltipCode = null;
    this.tooltipEl.classList.remove("visible");
  }

  private updateVisitedStateAttributes() {
    if (!this.shadowRoot) return;

    for (const path of this.shadowRoot.querySelectorAll<SVGPathElement>(
      ".country"
    )) {
      const code = path.dataset.code;
      if (!code) continue;
      path.classList.toggle("visited", this.visitedCodes.has(code));
      path.setAttribute(
        "aria-label",
        this.describeCountry(code, this.visitedCodes.has(code))
      );
    }
  }
}

customElements.define("mapme-map", MapmeMapElement);
