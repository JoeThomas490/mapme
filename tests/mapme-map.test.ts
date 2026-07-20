import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { MapmeMapElement } from "../src/mapme-map";
import "../src/mapme-map";

describe("MapmeMapElement", () => {
  let map: MapmeMapElement;

  beforeEach(() => {
    map = document.createElement("mapme-map") as MapmeMapElement;
    document.body.append(map);
  });

  afterEach(() => {
    map.remove();
  });

  it("renders country paths in shadow DOM", () => {
    const paths = map.shadowRoot?.querySelectorAll(".country");
    expect(paths?.length).toBeGreaterThan(200);
  });

  it("applies visited class from the visited attribute", () => {
    map.setAttribute("visited", '["US","GB"]');

    const us = map.shadowRoot?.querySelector('[data-code="US"]');
    const fr = map.shadowRoot?.querySelector('[data-code="FR"]');

    expect(us?.classList.contains("visited")).toBe(true);
    expect(fr?.classList.contains("visited")).toBe(false);
  });

  it("updates visited highlighting via the visited property", () => {
    map.visited = ["FR", "DE"];

    const fr = map.shadowRoot?.querySelector('[data-code="FR"]');
    const us = map.shadowRoot?.querySelector('[data-code="US"]');

    expect(fr?.classList.contains("visited")).toBe(true);
    expect(us?.classList.contains("visited")).toBe(false);
  });

  it("dispatches mapme:country-click with code and visited status", () => {
    map.setAttribute("visited", '["US"]');
    const handler = vi.fn();
    map.addEventListener("mapme:country-click", handler);

    const us = map.shadowRoot?.querySelector('[data-code="US"]') as SVGPathElement;
    us.dispatchEvent(new MouseEvent("click", { bubbles: true }));

    expect(handler).toHaveBeenCalledOnce();
    expect(handler.mock.calls[0][0].detail).toEqual({
      code: "US",
      visited: true,
    });
  });
});
