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
import { useDirectory } from "./ui";
import { Icon, type IconName } from "./Icon";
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
  const [business, setBusiness] = useState(filter === "north" || filter === "south");
  const locations = useMemo(() => stores.filter((s) => includesStore(filter, s)), [filter]);
  const metrics: [IconName, string, number, () => void][] = [
    ["store", t("Locations", "등록 지점"), stores.length, () => setList(!list)],
    ["people", t("Team Members", "직원"), people.length, () => navigate("people")],
    ["pin", t("Regions", "지역"), regionIds.length, () => navigate("regions")],
  ];
  function setFilter(id: MapFilter) {
    changeFilter(id);
    if (!includesStore(id, selected)) select(stores.find((s) => includesStore(id, s))!);
  }
  function pick(s: Store) {
    select(s);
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
  return (
    <>
      <div className="dashboard-bar">
        <div className="metrics">
          {metrics.map(([icon, title, value, action]) => (
            <button className="card metric" key={icon} onClick={action}>
              <span className="icon-well">
                <Icon name={icon} size={26} />
              </span>
              <span>
                {title}
                <strong>{value}</strong>
              </span>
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
      <div className="network-grid">
        <section id="map-panel" className="card map-panel">
          {list ? (
            <div className="store-list">
              <div className="flex items-center justify-between">
                <h2 className="heading">
                  {t("Locations", "등록 지점")} · {locations.length}
                </h2>
                <button className="action" onClick={() => setList(false)}>
                  <Icon name="map" size={16} />
                  {t("Map", "지도")}
                </button>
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
        <section id="detail-panel" className="card preview" aria-live="polite">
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
                <strong>{selected.location}</strong>
                <small>{selected.address}</small>
              </div>
              <Directions store={selected} />
            </div>
            {manager && <Contact member={manager} />}
            {!!selected.sports?.length && (
              <div className="sports-line">
                <h3>
                  <Icon name="bag" />
                  {t("Sports in Store", "운영 스포츠")}
                </h3>
                <Sports store={selected} />
              </div>
            )}
            <button className="primary" onClick={() => visit(selected)}>
              {t("View Store Profile", "매장 프로필 보기")}
              <Icon name="arrow" />
            </button>
          </div>
        </section>
      </div>
    </>
  );
}
