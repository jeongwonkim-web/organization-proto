import { useLayoutEffect, useRef, useState } from "react";
import Map from "ol/Map.js";
import View from "ol/View.js";
import { boundingExtent } from "ol/extent.js";
import { fromLonLat, transformExtent } from "ol/proj.js";
import { type Store, stores, storeLabel } from "./data";
import { useDirectory } from "./ui";
import { Icon } from "./Icon";
import type { MapProps } from "./StoreMap";
import { layoutMarkers, type Marker } from "./mapLabels";
import { mapLayers } from "./mapLayers";

const overviewZoom = 8.2;
const project = (bounds: number[]) => transformExtent(bounds, "EPSG:4326", "EPSG:3857");
const point = (s: Store) => fromLonLat(s.coordinates);

function StorePin() {
  // Figma Make export, Store pin / Centered logo (public/assets/73ce6a384ea99ede.svg).
  return (
    <svg width="28" height="36" viewBox="0 0 28 36" aria-hidden="true">
      <path
        d="M14 1C6.7 1 1 6.8 1 14C1 23.2 14 35 14 35C14 35 27 23.2 27 14C27 6.8 21.2 1 14 1Z"
        fill="var(--pin)"
        stroke="white"
        strokeWidth="2"
      />
      <path
        d="M17.5404 7.77778C12.6763 7.77778 6.62574 12.8105 6.62574 16.9815C6.62574 19.1358 8.28043 20.2222 10.4659 20.2222C12.0706 20.2222 14.0125 19.6353 15.8857 18.5051V10.1817C15.3862 11.0372 13.0384 14.4839 11.1527 16.3197C10.1911 17.2563 9.42934 17.6621 8.77371 17.6621C8.03691 17.6621 7.68724 17.1626 7.68724 16.4196C7.68724 13.0478 13.3631 8.66444 17.122 8.66444C18.6706 8.66444 19.6696 9.35129 19.6696 10.6875C19.6696 11.9114 18.8392 13.4474 17.4218 14.8648V17.4436C19.8944 15.4892 21.3743 12.9978 21.3743 10.9872C21.3743 8.87049 19.7258 7.77778 17.5404 7.77778Z"
        fill="white"
      />
    </svg>
  );
}

function fit(map: Map, items: Store[], country = false) {
  const [w, h] = map.getSize()!;
  const padX = Math.min(w * 0.15, 76),
    padY = Math.min(h * 0.2, 76);
  map
    .getView()
    .fit(country ? project([125.5, 33.1, 129.8, 38.65]) : boundingExtent(items.map(point)), {
      padding: [Math.min(h * 0.24, 106), padX, padY, padX],
      maxZoom: 17,
    });
}
export default function MapSurface({
  selected,
  select,
  locations = stores,
  filter = "",
  locator = false,
  list,
}: MapProps) {
  const { t, ko } = useDirectory();
  const target = useRef<HTMLDivElement>(null);
  const instance = useRef<Map | null>(null);
  const layerSwitch = useRef<((enabled: boolean) => void) | null>(null);
  const [markers, setMarkers] = useState<Marker[]>([]);
  const [zoom, setZoom] = useState(10);
  const [failed, setFailed] = useState(false);
  const [online, setOnline] = useState(
    () => !locator && sessionStorage.getItem("mapStyle") === "street",
  );
  const [offlineNotice, setOfflineNotice] = useState(false);
  function changeLayer(enabled: boolean) {
    setOfflineNotice(false);
    sessionStorage.setItem("mapStyle", enabled ? "street" : "ice");
    setOnline(enabled);
  }
  const focus = locator ? selected : undefined;
  useLayoutEffect(() => {
    const { layers, setStreet } = mapLayers(
      filter,
      focus ? [focus] : locations,
      () => setFailed(true),
      () => {
        changeLayer(false);
        setOfflineNotice(true);
      },
    );
    layerSwitch.current = setStreet;
    const map = new Map({
      target: target.current!,
      layers,
      controls: [],
      interactions: locator ? [] : undefined,
      view: new View({
        center: point(focus || locations[0]),
        zoom: focus ? 16 : 10,
        minZoom: 5,
        maxZoom: 17,
        extent: project([123, 32, 132, 40]),
        constrainOnlyCenter: true,
        enableRotation: false,
      }),
    });
    instance.current = map;
    if (!focus) fit(map, locations);
    let width = map.getSize()?.[0];
    const resize = () => {
      const size = map.getSize();
      if (!focus && size && size[0] !== width && size.every((v) => v > 0)) fit(map, locations);
      width = size?.[0];
    };
    map.on("change:size", resize);
    return () => {
      layerSwitch.current = null;
      instance.current = null;
      for (const layer of layers) layer.dispose();
      map.dispose();
    };
  }, [locations, filter, focus, locator]);

  useLayoutEffect(() => {
    layerSwitch.current?.(online);
  }, [online, locations, filter, focus, locator]);

  useLayoutEffect(() => {
    const map = instance.current!;
    let last = "";
    function sync() {
      const view = map.getView();
      const key = [view.getCenter(), view.getResolution(), map.getSize()].join("/");
      if (last === key || !map.getSize()?.every((size) => size > 0)) return;
      last = key;
      const level = view.getZoom()!;
      setZoom(level);
      const points = (locator ? [selected] : locations).map((store) => {
        const [x, y] = map.getPixelFromCoordinate(point(store));
        return { x, y, store };
      });
      const controls = target.current!.parentElement!.querySelectorAll<HTMLElement>(
        ".map-options, .map-tools, .legend, .map-credit",
      );
      const boxes = Array.from(controls, (el) => ({
        left: el.offsetLeft,
        top: el.offsetTop,
        width: el.offsetWidth,
        height: el.offsetHeight,
      }));
      setMarkers(
        layoutMarkers(
          points,
          map.getSize()!,
          boxes,
          locator || level < overviewZoom,
          locator ? undefined : { selectedId: selected.id, zoom: level },
        ),
      );
    }
    map.on("postrender", sync);
    map.render();
    return () => map.un("postrender", sync);
  }, [selected, locations, locator, filter, ko, online]);

  function zoomToStore() {
    const view = instance.current!.getView();
    view.setCenter(point(selected));
    view.setZoom(16);
  }
  function reset() {
    const map = instance.current!;
    if (focus) zoomToStore();
    else fit(map, locations);
  }
  const overview = zoom < overviewZoom;
  const special = locations.filter((s) => s.mapAccent).length;
  return (
    <div className={`map-viewport ${locator ? "team-map" : ""}`}>
      <div
        className="basemap"
        ref={target}
        tabIndex={locator ? undefined : 0}
        aria-label={t("Store map", "매장 지도")}
      />
      {!locator && (
        <svg className="pin-connectors" aria-hidden="true">
          {markers.map(
            ({ pin, label, items }) =>
              label &&
              items.some((item) => item.id === selected.id) && (
                <line
                  key={items[0].id}
                  x1={pin.left + pin.width / 2}
                  y1={pin.top + pin.height / 2}
                  x2={label.left + label.width / 2}
                  y2={label.top + label.height / 2}
                />
              ),
          )}
        </svg>
      )}
      {markers.map(({ x, y, items, pin, label }) => {
        const [s] = items;
        const activeStore = items.find((item) => item.id === selected.id);
        const active = !!activeStore;
        const cluster = items.length > 1;
        const accent = items.some((i) => i.mapAccent);
        const title = items.map(storeLabel).join(", ");
        const style = locator ? { left: x, top: y } : pin;
        if (locator)
          return (
            <i key={s.id} className="map-marker" style={style} aria-current="true" title={title}>
              <StorePin />
            </i>
          );
        return (
          <button
            key={s.id}
            className={`map-marker ${cluster ? "cluster" : ""} ${accent ? "accent" : ""}`}
            style={style}
            aria-current={active || undefined}
            title={title}
            aria-label={cluster ? t("Zoom to ", "확대 ") + title : t("Select ", "선택 ") + title}
            onClick={() => (cluster ? fit(instance.current!, items) : select(s))}
          >
            {cluster ? items.length : <StorePin />}
            {label ? (
              <span
                className="pin-label"
                style={{
                  ...label,
                  left: label.left - pin.left,
                  top: label.top - pin.top,
                }}
              >
                {activeStore ? (
                  <>
                    <strong>{activeStore.english}</strong>
                    <small>{activeStore.code}</small>
                  </>
                ) : (
                  items.map((item) => <span key={item.id}>{item.english}</span>)
                )}
              </span>
            ) : (
              <span className="pin-tip">{title}</span>
            )}
          </button>
        );
      })}
      {!locator && (
        <div className="map-options map-style">
          <button onClick={() => fit(instance.current!, locations, !overview)}>
            <Icon name="map" size={16} />
            {overview ? t("Metro area", "서울·경기") : t("Korea", "전국 보기")}
          </button>
          <button
            title={
              online
                ? t("Switch to local map", "로컬 지도로 전환")
                : t("Online OpenStreetMap", "온라인 OpenStreetMap 지도")
            }
            onClick={() => changeLayer(!online)}
          >
            <Icon name="layers" size={16} />
            {online ? t("Ice blue", "아이스 블루") : t("Street map", "거리 지도")}
          </button>
        </div>
      )}
      {!locator && (
        <div className="map-options view-switch" role="group" aria-label={t("View", "표시 방식")}>
          <button aria-pressed="true" onClick={reset}>
            <Icon name="map" size={16} />
            {t("Map", "지도")}
          </button>
          {list && (
            <button onClick={list}>
              <Icon name="list" size={16} />
              {t("Store list", "매장 목록")}
            </button>
          )}
        </div>
      )}
      {!locator && (
        <>
          <div className="map-tools">
            <div>
              <button
                aria-label={t("Zoom in", "지도 확대")}
                disabled={zoom >= 17}
                onClick={() => instance.current!.getView().adjustZoom(1)}
              >
                <Icon name="plus" />
              </button>
              <button
                aria-label={t("Zoom out", "지도 축소")}
                disabled={zoom <= 5}
                onClick={() => instance.current!.getView().adjustZoom(-1)}
              >
                <Icon name="minus" />
              </button>
            </div>
            <button
              aria-label={t("Center on ", "지도에서 확대 ") + storeLabel(selected)}
              title={t("Center on ", "지도에서 확대 ") + storeLabel(selected)}
              onClick={zoomToStore}
            >
              <Icon name="pin" />
            </button>
            <button aria-label={t("Reset map", "지도 초기화")} onClick={reset}>
              <Icon name="center" />
            </button>
          </div>
          <div className="legend">
            <span>
              <Icon name="pin" size={16} />
              {t("Decathlon store", "데카트론 매장")}
            </span>
            <span>
              <i className="legend-cluster">#</i>
              {t("Store cluster", "매장 클러스터")}
            </span>
            {special > 0 && (
              <span>
                <i className="mint" />
                {t("Flagship & pop-up", "플래그십·팝업")}
              </span>
            )}
          </div>
        </>
      )}
      {!online && failed && (
        <p className="map-error" role="alert">
          {t("Could not load the local map", "로컬 지도를 불러올 수 없습니다")}
        </p>
      )}
      {offlineNotice && (
        <button className="offline-notice" onClick={() => setOfflineNotice(false)}>
          {t(
            "Street map unavailable · Using local map",
            "거리 지도를 불러올 수 없어 로컬 지도로 전환했습니다",
          )}{" "}
          <Icon name="close" size={14} />
        </button>
      )}
      <div className="map-credit">
        <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">
          © OpenStreetMap
        </a>
        {!online && (
          <>
            {" "}
            ·{" "}
            <a href="https://protomaps.com" target="_blank" rel="noreferrer">
              Protomaps
            </a>
          </>
        )}
      </div>
    </div>
  );
}
