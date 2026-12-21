import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { FileSource, PMTiles } from "pmtiles";
import { fromLonLat } from "ol/proj.js";
import { createXYZ } from "ol/tilegrid.js";
import MVT from "ol/format/MVT.js";
import { layoutMarkers } from "../src/mapLabels.ts";
import { stores } from "../src/data.ts";

test("local map covers all 19 sites, from national overview to building detail", async () => {
  const file = new File(
    [await readFile(new URL("../public/korea.pmtiles", import.meta.url))],
    "korea.pmtiles",
  );
  const archive = new PMTiles(new FileSource(file));
  const grid = createXYZ({ maxZoom: 14 });
  const format = new MVT();
  for (const store of stores) {
    const position = fromLonLat(store.coordinates);
    for (const z of [6, 9, 11, 14]) {
      const coord = grid.getTileCoordForCoordAndZ(position, z);
      const tile = await archive.getZxy(...coord);
      assert.ok(tile, store.name + " z" + z);
      if (z === 6 || z === 11) continue;
      const features = format.readFeatures(tile.data, {
        extent: grid.getTileCoordExtent(coord),
        featureProjection: "EPSG:3857",
      });
      if (z === 14) {
        assert.ok(
          features.some((f) => f.get("layer") === "buildings"),
          store.name,
        );
        assert.ok(
          features.some((f) => f.get("layer") === "roads"),
          store.name,
        );
      } else {
        const region = store.address.startsWith("서울") ? "seoul" : "gyeonggi";
        assert.ok(
          features.some((f) => f.get("layer") === region),
          store.name,
        );
      }
    }
  }
});

test("metro view fits every store name, including clusters, without covering pins or controls", () => {
  const coordinates = stores.map((store) => fromLonLat(store.coordinates));
  const xs = coordinates.map(([x]) => x);
  const ys = coordinates.map(([, y]) => y);
  const centerX = (Math.min(...xs) + Math.max(...xs)) / 2;
  const centerY = (Math.min(...ys) + Math.max(...ys)) / 2;
  for (const [width, height] of [
    [288, 422],
    [358, 422],
    [400, 422],
    [540, 422],
    [672, 570],
    [772, 687],
    [1142, 877],
  ]) {
    const scale = Math.min(
      (width - Math.min(width * 0.3, 152)) / (Math.max(...xs) - Math.min(...xs)),
      (height - 152) / (Math.max(...ys) - Math.min(...ys)),
    );
    const points = coordinates.map(([x, y], i) => ({
      store: stores[i],
      x: width / 2 + (x - centerX) * scale,
      y: height / 2 - (y - centerY) * scale,
    }));
    const compact = width <= 570;
    const controls = [
      { left: 0, top: 0, width, height: compact ? 36 : 50 },
      { left: 0, top: height - 60, width: compact ? 210 : 300, height: 60 },
      {
        left: width - (compact ? 40 : 55),
        top: height - (compact ? 200 : 250),
        width: 55,
        height: 180,
      },
    ];
    const markers = layoutMarkers(points, [width, height], controls, false);
    const occupied = [...controls, ...markers.map((marker) => marker.pin)];
    assert.deepEqual(
      markers
        .flatMap((m) => m.items)
        .map((s) => s.id)
        .sort(),
      stores.map((s) => s.id).sort(),
    );
    for (const { label, items } of markers) {
      const message = width + "px " + items.map((s) => s.english).join(", ");
      assert.ok(label, message);
      assert.ok(
        label.left >= 0 &&
          label.top >= 0 &&
          label.left + label.width <= width &&
          label.top + label.height <= height,
        message,
      );
      for (const box of occupied) {
        assert.ok(
          label.left >= box.left + box.width ||
            box.left >= label.left + label.width ||
            label.top >= box.top + box.height ||
            box.top >= label.top + label.height,
          message,
        );
      }
      occupied.push(label);
    }
  }
});

test("map prioritizes the selection, clusters nearby stores, and reveals names as zoom increases", () => {
  const points = [
    { store: stores[6], x: 210, y: 200 },
    { store: stores[0], x: 252, y: 202 },
    { store: stores[1], x: 280, y: 202 },
    { store: stores[2], x: 440, y: 330 },
  ];
  const selectedId = stores[6].id;
  const atMetro = layoutMarkers(points, [560, 480], [], false, { selectedId, zoom: 10 });
  const selected = atMetro.find((marker) => marker.items[0].id === selectedId);
  assert.equal(selected.items.length, 1);
  assert.ok(selected.label);
  assert.ok(atMetro.some((marker) => marker.items.length === 2));
  assert.ok(atMetro.filter((marker) => marker !== selected).every((marker) => !marker.label));
  const atStreet = layoutMarkers(points, [560, 480], [], false, { selectedId, zoom: 13 });
  assert.equal(atStreet.length, points.length);
  assert.ok(atStreet.filter((marker) => marker.label).length > 1);
  assert.ok(
    selected.pin.height > atStreet.find((marker) => marker.items[0].id === stores[0].id).pin.height,
  );
});
