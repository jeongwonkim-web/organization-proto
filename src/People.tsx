import { useState } from "react";
import {
  storeLabel,
  type Employee,
  departments,
  positions,
  sports,
  regions,
  regionOf,
  people,
  stores,
  matchPerson,
} from "./data";
import { Avatar, useDirectory, Choose } from "./ui";

export function PersonLink({ member }: { member?: Employee }) {
  const { open } = useDirectory();
  return member ? (
    <button className="link" onClick={() => open(member)}>
      {member.name}
    </button>
  ) : (
    <>—</>
  );
}

export function People({ members, full = false }: { members: Employee[]; full?: boolean }) {
  const { describe, open, t } = useDirectory();
  if (!members.length)
    return <p className="empty">{t("No matching team members", "해당하는 직원이 없습니다")}</p>;
  return (
    <div className="people-table mt-2 text-xs">
      <div className={`person-row table-head font-bold ${full ? "full" : ""}`}>
        <span>{t("Name", "이름")}</span>
        <span>{t("Role", "직책")}</span>
        <span>{t("Department / Sport", "부서 / 스포츠")}</span>
        {full && (
          <>
            <span>{t("Store / HQ · Region", "매장 / 본사 · 지역")}</span>
            <span>{t("Work Email", "업무 이메일")}</span>
          </>
        )}
      </div>
      {members.map((p) => {
        const { role, dept, region, unit, sport } = describe(p);
        return (
          <div key={p.id} className="border-b border-(--line)">
            <button
              className={`person-row text-left hover:bg-(--hover) ${full ? "full" : ""}`}
              onClick={() => open(p)}
            >
              <span className="member-name flex items-center gap-2 font-bold">
                <Avatar member={p} />
                <span>
                  {p.name}
                  {p.english && <small className="block font-normal">{p.english}</small>}
                </span>
              </span>
              <span>{role}</span>
              <span>
                {dept}
                {sport !== "—" && sport !== dept && (
                  <small className="block text-(--muted)">{sport}</small>
                )}
              </span>
              {full && (
                <>
                  <span>
                    {unit}
                    {region !== "—" && region !== unit && (
                      <small className="block text-(--muted)">{region}</small>
                    )}
                  </span>
                  <span className="person-email">{p.email}</span>
                </>
              )}
            </button>
          </div>
        );
      })}
    </div>
  );
}

export function Directory() {
  const { t, label } = useDirectory();
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<Record<string, string>>({});
  const options = (values: Record<string, string[]>): [string, string][] =>
    Object.entries(values).map(([id, pair]) => [id, label(pair)]);
  const selectors: [string, string, [string, string][]][] = [
    ["region", t("Region", "지역"), options(regions)],
    ["store", t("Store", "매장"), stores.map((s) => [s.id, storeLabel(s)])],
    ["department", t("Department", "부서"), options(departments)],
    ["position", t("Position", "직책"), options(positions)],
    ["sport", t("Sport", "스포츠"), options(sports)],
  ];
  const results = people.filter(
    (p) =>
      matchPerson(p, query) &&
      (!filters.region || regionOf(p) === filters.region) &&
      (!filters.store || p.store === filters.store) &&
      (!filters.department || p.department === filters.department) &&
      (!filters.position || p.position === filters.position) &&
      (!filters.sport || p.sports.some((id) => id === filters.sport)),
  );
  return (
    <section className="panel">
      <div className="flex flex-wrap items-center gap-3">
        <input
          className="control grow"
          type="search"
          aria-label={t("Search people", "직원 검색")}
          placeholder={t("Search people", "직원 검색")}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button
          className="action"
          onClick={() => {
            setFilters({});
            setQuery("");
          }}
        >
          {t("Reset", "초기화")}
        </button>
        <span role="status" className="text-xs text-(--muted)">
          {t(`${results.length} results`, `검색 결과 ${results.length}명`)}
        </span>
      </div>
      <div className="my-4 grid grid-cols-2 gap-2 md:grid-cols-5">
        {selectors.map(([key, title, items]) => (
          <Choose
            key={key}
            title={title}
            options={items}
            value={filters[key] || ""}
            onChange={(v) => setFilters({ ...filters, [key]: v })}
          />
        ))}
      </div>
      <People members={results} full />
    </section>
  );
}
