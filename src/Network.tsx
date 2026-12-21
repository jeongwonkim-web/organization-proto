import { useMemo, useState } from "react";
import {
  type Store,
  type Region,
  people,
  stores,
  storeLabel,
  atStore,
  leader,
  regionIds,
  regions,
} from "./data";
import { useDirectory, PanelHeader, Button } from "./ui";
import { Icon } from "./Icon";
import { StoreMap } from "./StoreMap";
import { StoreImage, Sports, Contact, Stat, StoreTitle, Directions } from "./Profiles";

export type MapFilter = Region | "" | "seoul" | "gyeonggi";

export function includesStore(filter: MapFilter, s: Store) {
  if (filter === "seoul") return !!s.address?.startsWith("서울");
  if (filter === "gyeonggi") return !!s.address?.startsWith("경기");
  return !filter || s.region === filter;
}

type NetworkProps = {
  selected: Store;
  select: (s: Store) => void;
  filter: MapFilter;
  changeFilter: (filter: MapFilter) => void;
  navigate: (page: "people" | "regions") => void;
};

export function Network({ selected, select, filter, changeFilter, navigate }: NetworkProps) {
  const { t, label, visit } = useDirectory();
  const [list, setList] = useState(false);
  const [panelOpen, setPanelOpen] = useState(true);
  const [business, setBusiness] = useState(filter === "north" || filter === "south");
  const locations = useMemo(() => stores.filter((s) => includesStore(filter, s)), [filter]);
  const metrics: [string, number, () => void][] = [
    [t("Locations", "등록 지점"), stores.length, () => setList(!list)],
    [t("Team Members", "직원"), people.length, () => navigate("people")],
    [t("Regions", "지역"), regionIds.length, () => navigate("regions")],
  ];
  function setFilter(id: MapFilter) {
    changeFilter(id);
    setPanelOpen(true);
    if (!includesStore(id, selected)) select(stores.find((s) => includesStore(id, s))!);
  }
  function pick(s: Store) {
    select(s);
    setPanelOpen(true);
    if (window.innerWidth < 900)
      requestAnimationFrame(() =>
        document.getElementById("detail-panel")?.scrollIntoView({ block: "nearest" }),
      );
  }
  const options: [MapFilter, string][] = business
    ? [
        ["", t("All Regions", "전체 지역")],
        ...regionIds.map((id): [Region, string] => [id, label(regions[id])]),
      ]
    : [
        ["", t("All Regions", "전체 지역")],
        ["seoul", t("Seoul", "서울")],
        ["gyeonggi", t("Gyeonggi", "경기")],
      ];
  const manager = leader(selected);
  function closePanel() {
    setPanelOpen(false);
    requestAnimationFrame(() =>
      document
        .querySelector<HTMLElement>(
          '#map-panel [aria-current="true"], #map-panel .view-switch button',
        )
        ?.focus({ preventScroll: true }),
    );
  }
  return (
    <>
      <div className="dashboard-bar">
        <div className="metrics">
          {metrics.map(([title, value, action]) => (
            <button className="metric" key={title} onClick={action}>
              <strong>{value}</strong>
              <span>{title}</span>
            </button>
          ))}
        </div>
        <div className="filters">
          <button
            className="filter-mode"
            aria-pressed={business}
            title={
              business
                ? t("Filter by city", "시도별 필터")
                : t("Filter by North or South Region", "북부·남부 필터")
            }
            aria-label={
              business
                ? t("Filter by city", "시도별 필터")
                : t("Filter by North or South Region", "북부·남부 필터")
            }
            onClick={() => {
              setBusiness(!business);
              setFilter("");
            }}
          >
            <Icon name="filter" size={17} />
            <span>{business ? t("Region", "운영 지역") : t("Area", "시도")}</span>
          </button>
          {options.map(([id, name]) => (
            <button
              key={id}
              className="pill"
              aria-pressed={id === filter}
              onClick={() => setFilter(id)}
            >
              {name}
            </button>
          ))}
        </div>
      </div>
      <div className="network-grid" data-panel-open={panelOpen}>
        <section id="map-panel" className="card map-panel">
          {list ? (
            <div className="store-list">
              <div className="list-toolbar">
                <div className="view-switch" role="group" aria-label={t("View", "표시 방식")}>
                  <button onClick={() => setList(false)}>
                    <Icon name="map" size={16} />
                    {t("Map", "지도")}
                  </button>
                  <button aria-pressed="true" onClick={() => setList(true)}>
                    <Icon name="list" size={16} />
                    {t("Store list", "매장 목록")}
                  </button>
                </div>
                <span>
                  {locations.length} {t("locations", "개 지점")}
                </span>
              </div>
              <div className="store-rows">
                {locations.map((s) => (
                  <button
                    key={s.id}
                    aria-current={s.id === selected.id || undefined}
                    onClick={() => pick(s)}
                  >
                    <span>
                      <strong>{storeLabel(s)}</strong>
                      <small className="kr">{s.name}</small>
                    </span>
                    <span>
                      {s.popupEnded && t("Ended", "종료")}
                      <Icon name="next" size={14} />
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <StoreMap
              key={filter}
              locations={locations}
              selected={selected}
              filter={filter}
              select={pick}
              list={() => setList(true)}
            />
          )}
        </section>
        {panelOpen && (
          <section
            id="detail-panel"
            className="preview"
            aria-live="polite"
            onKeyDown={(event) => {
              if (event.key === "Escape") closePanel();
            }}
          >
            <PanelHeader
              title={t("Selected store", "선택한 매장")}
              closeLabel={t("Close store details", "매장 정보 닫기")}
              onClose={closePanel}
            />
            <StoreImage store={selected} />
            <StoreTitle store={selected} />
            <div className="preview-body">
              <div className="quick-stats">
                <Stat
                  icon="people"
                  title={t("Team Members", "등록 직원")}
                  value={atStore(selected).length || "—"}
                />
                <Stat icon="size" title={t("Store Size", "매장 면적")} value={selected.area} />
              </div>
              <div className="store-address">
                <div>
                  <h3>{t("Location", "매장 위치")}</h3>
                  <p>{selected.location || t("Location unavailable", "위치 정보 미등록")}</p>
                  {selected.address && <small>{selected.address}</small>}
                </div>
                <Directions store={selected} />
              </div>
              <div className="detail-block">
                <h3>{t("Store Leader", "스토어 리더")}</h3>
                {manager ? (
                  <Contact member={manager} compact />
                ) : (
                  <p className="unavailable">{t("No leader listed", "등록된 리더가 없습니다")}</p>
                )}
              </div>
              <div className="sports-line">
                <h3>{t("Sports in Store", "운영 스포츠")}</h3>
                <Sports store={selected} />
              </div>
              <Button variant="primary" onClick={() => visit(selected)}>
                {t("View Store Profile", "매장 프로필 보기")}
                <Icon name="arrow" />
              </Button>
            </div>
          </section>
        )}
      </div>
    </>
  );
}
