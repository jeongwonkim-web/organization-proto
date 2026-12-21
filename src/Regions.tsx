import { useState } from "react";
import {
  storeLabel,
  type Employee,
  type Region,
  regions,
  regionIds,
  regionOf,
  stores,
  people,
  leader,
  atStore,
  matchStore,
} from "./data";
import { Avatar, displayName, useDirectory } from "./ui";
import { PersonLink } from "./People";
import { Stat } from "./Profiles";
import { Organization } from "./Organization";
import { Icon } from "./Icon";

export default function Regions() {
  const { label, t, visit, open, ko } = useDirectory();
  const [region, setRegion] = useState<Region>("north");
  const [query, setQuery] = useState("");
  const [highlighted, setHighlighted] = useState<Employee>();
  const locations = stores.filter((s) => s.region === region),
    members = people.filter((p) => regionOf(p) === region);
  const results = locations.filter((s) => matchStore(s, query));
  const unassigned = stores.filter((s) => !s.region);
  return (
    <section className="region-panel">
      <div className="region-tabs" role="group" aria-label={t("Region", "지역")}>
        {regionIds.map((id) => (
          <button
            key={id}
            className="pill"
            aria-pressed={id === region}
            onClick={() => {
              setRegion(id);
              setQuery("");
              setHighlighted(undefined);
            }}
          >
            {label(regions[id])}
          </button>
        ))}
      </div>
      <div className="region-stats card">
        <Stat icon="store" title={t("Stores", "매장")} value={locations.length} />
        <Stat icon="people" title={t("Team Members", "직원")} value={members.length} />
        <Stat
          icon="person"
          title={t("Region Leader", "지역 리더")}
          value={<PersonLink member={members.find((p) => p.position === "region")} />}
        />
      </div>
      <div className="region-layout">
        <section className="card region-stores">
          <div className="region-list-head">
            <h3 className="heading">
              {t("Stores in ", "매장 · ")}
              {label(regions[region])}
            </h3>
            <div className="directory-search">
              <Icon name="search" size={18} />
              <input
                type="search"
                className="control w-full"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label={t("Search region stores", "지역 내 매장 검색")}
                placeholder={t("Search region stores", "지역 내 매장 검색")}
              />
            </div>
          </div>
          <div className="region-row table-head">
            <span>{t("Store Name", "매장명")}</span>
            <span>{t("Code", "코드")}</span>
            <span>{t("Store Leader", "매장 리더")}</span>
            <span>{t("Team Members", "직원")}</span>
          </div>
          {results.map((s) => {
            const manager = leader(s);
            return (
              <div
                key={s.id}
                className="region-row"
                data-highlighted={highlighted?.store === s.id || undefined}
              >
                <button className="link text-left" onClick={() => visit(s)}>
                  {ko ? s.name : s.english}
                </button>
                <span>{s.code || "—"}</span>
                {manager ? (
                  <PersonLink member={manager} />
                ) : (
                  <span className="unavailable">{t("Not registered", "미등록")}</span>
                )}
                <span>{atStore(s).length || "—"}</span>
              </div>
            );
          })}
          {!results.length && (
            <p className="empty">{t("No matching stores", "검색 결과가 없습니다")}</p>
          )}
        </section>
        <div className="region-team">
          <Organization
            key={region}
            members={members}
            title={t("Region Organization", "지역 조직도")}
            regional
            onHighlight={setHighlighted}
          />
          <section className="card region-members">
            <h3 className="heading">{t("Team Members", "직원 목록")}</h3>
            {members.length ? (
              <div className="region-member-list">
                {members.map((p) => (
                  <button key={p.id} className="region-member" onClick={() => open(p)}>
                    <Avatar member={p} />
                    <span>{displayName(p, ko)}</span>
                  </button>
                ))}
              </div>
            ) : (
              <p className="empty">{t("No team members listed", "등록된 직원이 없습니다")}</p>
            )}
          </section>
        </div>
      </div>
      {unassigned.length > 0 && (
        <div className="region-unassigned">
          {t("Region unconfirmed", "지역 미확인")} · {unassigned.length}
          {unassigned.map((s) => (
            <button key={s.id} className="link" onClick={() => visit(s)}>
              {storeLabel(s)}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
