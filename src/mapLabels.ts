import type { Store } from "./data";

type Rect = { left: number; top: number; width: number; height: number };
type Point = { x: number; y: number; store: Store };
export type Marker = {
  x: number;
  y: number;
  items: Store[];
  pin: Rect;
  label?: Rect;
};

function intersects(a: Rect, b: Rect) {
  return (
    a.left < b.left + b.width + 3 &&
    b.left < a.left + a.width + 3 &&
    a.top < b.top + b.height + 3 &&
    b.top < a.top + a.height + 3
  );
}

// Try placements touching the pin first, then slide along its sides in dense areas.
function* positions(pin: Rect, width: number, height: number, preferLeft: boolean) {
  const x = pin.left + pin.width / 2;
  const y = pin.top + pin.height / 2;
  const sides = [pin.left + pin.width + 4, pin.left - width - 4];
  if (preferLeft) sides.reverse();
  const ends = [pin.top + pin.height + 4, pin.top - height - 4];
  for (const left of sides) yield { left, top: y - height / 2, width, height };
  for (const top of ends) yield { left: x - width / 2, top, width, height };
  for (const left of sides) {
    yield { left, top: y - height, width, height };
    yield { left, top: y, width, height };
  }
  for (const top of ends) {
    yield { left: x - 8, top, width, height };
    yield { left: x + 8 - width, top, width, height };
  }

  for (const left of sides) {
    for (const top of ends) yield { left: left + (left < x ? 6 : -6), top, width, height };
  }

  // Expand the search only when all adjacent slots are blocked.
  for (let gap = 8; gap <= 96; gap += 8) {
    for (const offset of [0, -gap, gap, -gap / 2, gap / 2]) {
      for (const left of sides) {
        yield { left: left + (left < x ? -gap : gap), top: y - height / 2 + offset, width, height };
      }
      for (const top of ends) {
        yield { left: x - width / 2 + offset, top: top + (top < y ? -gap : gap), width, height };
      }
    }
  }
}

function nearestSpace(
  pin: Rect,
  w: number,
  h: number,
  width: number,
  height: number,
  occupied: Rect[],
) {
  const xs = [
    4,
    width - w - 4,
    ...occupied.flatMap((box) => [box.left - w - 4, box.left + box.width + 4]),
  ];
  const ys = [
    4,
    height - h - 4,
    ...occupied.flatMap((box) => [box.top - h - 4, box.top + box.height + 4]),
  ];
  let nearest: Rect | undefined;
  let distance = Infinity;
  for (const left of xs) {
    for (const top of ys) {
      if (left < 4 || top < 4 || left + w > width - 4 || top + h > height - 4) continue;
      const box = { left, top, width: w, height: h };
      const d = Math.hypot(
        left + w / 2 - pin.left - pin.width / 2,
        top + h / 2 - pin.top - pin.height / 2,
      );
      if (d >= distance || occupied.some((other) => intersects(box, other))) continue;
      nearest = box;
      distance = d;
    }
  }
  return nearest;
}

export function layoutMarkers(
  points: Point[],
  [width, height]: number[],
  controls: Rect[],
  overview: boolean,
) {
  const compact = width <= 570;
  const size = compact ? 20 : 26;
  // Wider English labels need more space between groups on narrow maps.
  const clusterDistance = overview ? (compact ? 28 : 30) : width <= 360 ? 66 : compact ? 45 : 30;
  const markers: Marker[] = [];
  for (const { x, y, store } of points) {
    if (x < 0 || y < 0 || x > width || y > height) continue;
    let distance = clusterDistance;
    let nearby: Marker | undefined;
    for (const marker of markers) {
      const d = Math.hypot(marker.x - x, marker.y - y);
      if (d < distance) {
        nearby = marker;
        distance = d;
      }
    }
    if (nearby) {
      nearby.items.push(store);
      nearby.pin = {
        left: nearby.x - size / 2,
        top: nearby.y - size * 0.75,
        width: size,
        height: size,
      };
    } else {
      const h = Math.round((size * 36) / 28);
      markers.push({
        x,
        y,
        items: [store],
        pin: { left: x - size / 2, top: y - h, width: size, height: h },
      });
    }
  }
  if (overview) return markers;

  const occupied = [...controls, ...markers.map((m) => m.pin)];
  const font = compact ? 10 : 12;
  // Place the largest groups first. Individual labels fit into smaller gaps.
  for (const marker of [...markers].sort((a, b) => b.items.length - a.items.length)) {
    const w = Math.ceil(Math.max(...marker.items.map((s) => s.english.length)) * font * 0.56) + 12;
    const h = marker.items.length * (font + 4) + 6;
    for (const box of positions(marker.pin, w, h, marker.x < width / 2)) {
      if (box.left < 4 || box.top < 4 || box.left + w > width - 4 || box.top + h > height - 4)
        continue;
      if (occupied.some((other) => intersects(box, other))) continue;
      marker.label = box;
      occupied.push(box);
      break;
    }
    if (!marker.label) {
      marker.label = nearestSpace(marker.pin, w, h, width, height, occupied);
      if (marker.label) occupied.push(marker.label);
    }
  }
  return markers;
}
