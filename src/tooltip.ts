export function getCountryTooltipPosition(
  path: SVGPathElement,
  container: HTMLElement
): { x: number; y: number } | null {
  const svg = path.ownerSVGElement;
  if (!svg) return null;

  const bbox = path.getBBox();
  const centerX = bbox.x + bbox.width / 2;
  const topY = bbox.y;
  const containerRect = container.getBoundingClientRect();

  const point = svg.createSVGPoint?.();
  const screenCTM = svg.getScreenCTM();

  if (
    point &&
    screenCTM &&
    typeof point.matrixTransform === "function"
  ) {
    point.x = centerX;
    point.y = topY;
    const screenPoint = point.matrixTransform(screenCTM);

    return {
      x: screenPoint.x - containerRect.left,
      y: screenPoint.y - containerRect.top,
    };
  }

  const viewBox = svg.viewBox.baseVal;
  const viewBoxWidth = viewBox.width || svg.clientWidth;
  const viewBoxHeight = viewBox.height || svg.clientHeight;

  if (!viewBoxWidth || !viewBoxHeight) return null;

  const svgRect = svg.getBoundingClientRect();

  return {
    x:
      ((centerX - viewBox.x) / viewBoxWidth) * svgRect.width +
      svgRect.left -
      containerRect.left,
    y:
      ((topY - viewBox.y) / viewBoxHeight) * svgRect.height +
      svgRect.top -
      containerRect.top,
  };
}
