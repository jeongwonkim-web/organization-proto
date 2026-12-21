import { PMTiles } from "pmtiles";
import TileLayer from "ol/layer/Tile.js";
import OSM from "ol/source/OSM.js";
import VectorTile from "ol/VectorTile.js";
import TileState from "ol/TileState.js";
import MVT from "ol/format/MVT.js";
import VectorTileLayer from "ol/layer/VectorTile.js";
import VectorTileSource from "ol/source/VectorTile.js";
import { createXYZ } from "ol/tilegrid.js";
import { Style, Fill, Stroke, Text } from "ol/style.js";
import { fromLonLat, transformExtent } from "ol/proj.js";
import type { Store } from "./data";
import type { FeatureLike } from "ol/Feature.js";
import type { MapFilter } from "./Network";

const archive = new PMTiles("/korea.pmtiles");
const format = new MVT();
const grid = createXYZ({ minZoom: 6, maxZoom: 14, tileSize: 256 });
const regionTiles = grid.getTileRangeForExtentAndZ(
  transformExtent([126.3, 36.8, 128, 38.4], "EPSG:4326", "EPSG:3857"),
  9,
);
const levels = [14, 11, 9, 6];

// The local extract contains increasingly detailed coverage near the stores.
// Keep the parent's geographic extent when falling back outside a detail tile.
function tileReader() {
  // Land, street detail and area masks can request the same tile concurrently.
  const cache = new Map<string, ReturnType<typeof read>>();
  async function read(z: number, x: number, y: number) {
    const tile = await archive.getZxy(z, x, y);
    if (!tile) return;
    return format.readFeatures(tile.data, {
      extent: grid.getTileCoordExtent([z, x, y]),
      featureProjection: "EPSG:3857",
    });
  }
  return async function features([zoom, col, row]: number[], regionsOnly: boolean) {
    for (const z of regionsOnly ? [9] : levels) {
      if (z > zoom) continue;
      const x = col >> (zoom - z),
        y = row >> (zoom - z);
      const key = [z, x, y].join("/");
      let data = cache.get(key);
      if (!data) {
        data = read(z, x, y).catch(() => read(z, x, y));
        cache.set(key, data);
        if (cache.size > 80) cache.delete(cache.keys().next().value!);
      }
      const result = await data;
      if (result) {
        if (!regionsOnly) return result;
        return result.filter((f) => f.get("layer") === "seoul" || f.get("layer") === "gyeonggi");
      }
    }
    return [];
  };
}

function baseSource(features: ReturnType<typeof tileReader>, regionsOnly = false) {
  return new VectorTileSource({
    // The complete area polygons live at z9, including where detail tiles lack them.
    tileGrid: regionsOnly ? createXYZ({ minZoom: 9, maxZoom: 9 }) : grid,
    format,
    zDirection: 0,
    wrapX: false,
    transition: 0,
    tileUrlFunction: (coord) =>
      regionsOnly && !regionTiles.contains(coord) ? undefined : coord.join("/"),
    tileLoadFunction(tile) {
      if (!(tile instanceof VectorTile)) return;
      tile.setLoader(() => {
        features(tile.getTileCoord(), regionsOnly).then(
          (data) => tile.setFeatures(data),
          () => tile.setState(TileState.ERROR),
        );
      });
    },
  });
}

const fill = (color: string, zIndex: number) => new Style({ fill: new Fill({ color }), zIndex });
const line = (color: string, width: number, zIndex: number, lineDash?: number[]) =>
  new Style({ stroke: new Stroke({ color, width, lineDash }), zIndex });
const water = fill("#add8ed", 3),
  river = line("#b6d8f9", 1.6, 3);
const park = fill("#e2f1e7", 2),
  campus = fill("#f1f5fd", 2);
const border = line("#cbd5e1", 1, 8);
const buildings = fill("#dfe7f5", 4);
const highway = line("#c5d7ed", 1.8, 7),
  artery = line("#e1eaf5", 1.2, 6);
const rail = line("#b0bfdb", 1, 7, [4, 3]);
const street = line("#ffffff", 2, 5),
  avenue = line("#fff", 5, 6);
const halo = new Stroke({ color: "#ffffffed", width: 3 });

function mapStyle(locations: Store[]) {
  const pins = locations.map((store) => fromLonLat(store.coordinates));
  return (feature: FeatureLike, resolution: number) => {
    const kind = feature.get("kind"),
      layer = feature.get("layer");
    const detail = resolution < 14;
    switch (layer) {
      case "landuse":
        return kind === "aerodrome" || kind === "university" ? campus : park;
      case "water":
        return feature.getGeometry()?.getType().includes("Line") ? river : water;
      case "buildings":
        return buildings;
      case "boundaries":
        return border;
      case "roads":
        if (kind === "highway") return resolution > 500 ? undefined : highway;
        if (kind === "rail") return resolution < 45 ? rail : undefined;
        if (kind === "major_road") {
          const streetName = feature.get("name");
          if (streetName && resolution < 4) {
            return [
              avenue,
              new Style({
                zIndex: 9,
                text: new Text({
                  text: streetName,
                  placement: "line",
                  font: '11px "Noto Sans KR:Regular", sans-serif',
                  fill: new Fill({ color: "#65799e" }),
                  stroke: halo,
                  padding: [6, 18, 6, 18],
                }),
              }),
            ];
          }
          return detail ? avenue : resolution < 260 ? artery : undefined;
        }
        return detail ? street : undefined;
      case "pois":
      case "places": {
        const name = feature.get("name");
        const rank = feature.get("min_zoom");
        if (
          !name ||
          (layer === "pois" && !detail) ||
          (layer === "places" &&
            (rank > Math.log2(156543 / resolution) - 1 || (detail && rank < 9)))
        )
          return;
        // Keep city names from peeking out beneath the store pins and labels.
        const place = feature.getGeometry()?.getExtent();
        if (
          layer === "places" &&
          place &&
          resolution < 500 &&
          pins.some(
            ([x, y]) =>
              Math.abs(place[0] - x) < resolution * 34 &&
              Math.abs(place[1] - y - resolution * 12) < resolution * 18,
          )
        )
          return;
        const major = rank <= 6 && resolution < 500,
          station = kind === "station";
        return new Style({
          zIndex: major ? 12 : station ? 11 : 10,
          text: new Text({
            text: name,
            font:
              (major ? '16px "Noto Sans KR:Bold"' : '12px "Noto Sans KR:Regular"') + ", sans-serif",
            fill: new Fill({ color: major ? "#4d596b" : station ? "#3643ba" : "#64748b" }),
            stroke: halo,
            padding: [5, 7, 5, 7],
            overflow: true,
          }),
        });
      }
    }
  };
}

// Invert the selected polygon on its own canvas. This fades all map detail
// outside the region to 40%, without reducing the opacity of pins or controls.
function dimOutside(source: VectorTileSource, area: string) {
  const solid = fill("#fff", 0);
  const mask = new VectorTileLayer({
    source,
    className: "map-mask",
    renderMode: "vector",
    style: (feature) => (feature.get("layer") === area ? solid : undefined),
  });
  mask.on("postrender", ({ context }) => {
    if (!context || !("fillRect" in context)) return;
    context.save();
    context.globalCompositeOperation = "source-out";
    context.fillStyle = "rgba(240, 244, 250, 0.6)";
    context.fillRect(0, 0, context.canvas.width, context.canvas.height);
    context.restore();
  });
  return mask;
}

export function mapLayers(
  filter: MapFilter,
  locations: Store[],
  onError: () => void,
  onOffline: () => void,
) {
  const read = tileReader();
  const source = baseSource(read);
  source.on("tileloaderror", onError);
  const white = fill("#f7f9fc", 0);
  const land = new VectorTileLayer({
    source,
    renderMode: "vector",
    style: (feature) => (feature.get("layer") === "earth" ? white : undefined),
  });
  const localStyle = mapStyle(locations);
  const detail = new VectorTileLayer({
    source,
    renderMode: "vector",
    declutter: true,
    style: localStyle,
  });
  const street = new TileLayer({ className: "map-street", visible: false });
  const regions = baseSource(read, true);
  regions.on("tileloaderror", onError);
  const area = filter === "seoul" || filter === "gyeonggi" ? filter : undefined;
  const core = fill(area ? "#dce4ff" : "#eef1f9", 0);
  const highlight = new VectorTileLayer({
    source: regions,
    className: "map-core",
    renderMode: "vector",
    visible: !filter || !!area,
    style: (feature) => (feature.get("layer") === (area || "seoul") ? core : undefined),
  });
  const layers = [land, highlight, street, detail];
  if (area) layers.push(dimOutside(regions, area));

  function setStreet(enabled: boolean) {
    if (enabled) {
      const tiles = new OSM({ wrapX: false });
      tiles.once("tileloaderror", () => {
        if (street.getVisible() && street.getSource() === tiles) onOffline();
      });
      street.setSource(tiles);
    }
    // The street tiles already contain road and place labels.
    detail.setStyle(
      enabled
        ? (feature) => (feature.get("layer") === "boundaries" ? border : undefined)
        : localStyle,
    );
    street.setVisible(enabled);
  }
  return { layers, setStreet };
}
