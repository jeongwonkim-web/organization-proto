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
} from "./data";
import { useDirectory } from "./ui";
import { People, PersonLink } from "./People";
import { Stat } from "./Profiles";
import { Organization } from "./Organization";

export default function Regions() {
  const { label, t, visit } = useDirectory();
  const [region, setRegion] = useState<Region>("north");
  const [highlighted, setHighlighted] = useState<Employee>();
  const locations = stores.filter((s) => s.region === region),
    members = people.filter((p) => regionOf(p) === region);
  const unassigned = stores.filter((s) => !s.region);
  return (
    <section className="panel">
      <div className="flex gap-2">
        {regionIds.map((id) => (
          <button
            key={id}
            className="pill"
            aria-pressed={id === region}
            onClick={() => setRegion(id)}
          >
            {label(regions[id])}
          </button>
        ))}
      </div>
      <div className="region-stats">
        <Stat icon="store" title={t("Stores", "매장")} value={locations.length} />
        <Stat icon="people" title={t("Team Members", "직원")} value={members.length} />
        <Stat
          icon="person"
          title={t("Region Leader", "지역 리더")}
          value={<PersonLink member={members.find((p) => p.position === "region")} />}
        />
      </div>
      <div className="mb-6 grid gap-6 lg:grid-cols-[minmax(340px,38%)_1fr]">
        <div className="text-xs">
          <div className="region-row table-head">
            <span>{t("Store", "매장")}</span>
            <span>{t("Store Leader", "스토어 리더")}</span>
            {t("People", "직원")}
          </div>
          {locations.map((s) => (
            <div
              key={s.id}
              className="region-row"
              data-highlighted={highlighted?.store === s.id || undefined}
            >
              <button className="link text-left" onClick={() => visit(s)}>
                {storeLabel(s)}
              </button>
              <span>
                <PersonLink member={leader(s)} />
              </span>
              {atStore(s).length || "—"}
            </div>
          ))}
        </div>
        <Organization
          key={region}
          members={members}
          title={label(regions[region])}
          regional
          onHighlight={setHighlighted}
        />
      </div>
      {unassigned.length > 0 && (
        <div className="mb-5 flex flex-wrap gap-3 text-xs text-(--muted)">
          {t("Region unconfirmed", "지역 미확인")} · {unassigned.length}
          {unassigned.map((s) => (
            <button key={s.id} className="link" onClick={() => visit(s)}>
              {storeLabel(s)}
            </button>
          ))}
        </div>
      )}
      <h3 className="heading">{t("Team Members", "직원 목록")}</h3>
      <People full members={members} />
    </section>
  );
}
