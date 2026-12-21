import { useRef, useState } from "react";
import {
  storeLabel,
  storeOf,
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
import { Avatar, useDirectory, Choose, displayName, PanelHeader, Button } from "./ui";
import { Icon } from "./Icon";

export function PersonLink({ member }: { member?: Employee }) {
  const { open, ko } = useDirectory();
  return member ? (
    <button className="link" onClick={() => open(member)}>
      {displayName(member, ko)}
    </button>
  ) : (
    <>—</>
  );
}

export function People({
  members,
  full = false,
  selected,
  select,
}: {
  members: Employee[];
  full?: boolean;
  selected?: Employee;
  select?: (member: Employee, trigger: HTMLButtonElement) => void;
}) {
  const { describe, open, t, ko } = useDirectory();
  const [sort, setSort] = useState<{
    key: "name" | "role" | "dept" | "unit" | "email";
    descending: boolean;
  }>();
  const columns = [
    ["name", t("Name", "이름")],
    ["role", t("Role", "직책")],
    ["dept", t("Department / Sport", "부서 / 스포츠")],
    ...(full
      ? [
          ["unit", t("Store / HQ · Region", "매장 / 본사 · 지역")],
          ["email", select ? t("Contact", "연락처") : t("Work Email", "업무 이메일")],
        ]
      : []),
  ] as ["name" | "role" | "dept" | "unit" | "email", string][];
  const sorted = sort
    ? [...members].sort((a, b) => {
        const value = (p: Employee) =>
          sort.key === "name"
            ? ko
              ? p.name
              : p.english || p.name
            : sort.key === "email"
              ? p.email || ""
              : describe(p)[sort.key];
        return value(a).localeCompare(value(b), ko ? "ko" : "en") * (sort.descending ? -1 : 1);
      })
    : members;
  if (!members.length)
    return <p className="empty">{t("No matching team members", "해당하는 직원이 없습니다")}</p>;
  return (
    <div className="people-table mt-2 text-xs">
      <div className={`person-row table-head font-bold ${full ? "full" : ""}`}>
        {columns.map(([key, name]) => (
          <button
            key={key}
            className="table-sort"
            aria-label={t("Sort by ", "정렬 ") + name}
            aria-pressed={sort?.key === key}
            onClick={() => setSort({ key, descending: sort?.key === key && !sort.descending })}
          >
            {name}
            <span aria-hidden="true">
              {sort?.key === key ? (sort.descending ? "↓" : "↑") : "↕"}
            </span>
          </button>
        ))}
      </div>
      {full && (
        <div className="mobile-sort">
          <Choose
            title={t("Sort by", "정렬 기준")}
            value={sort?.key || ""}
            options={columns}
            onChange={(key) =>
              setSort(
                key ? { key: key as (typeof columns)[number][0], descending: false } : undefined,
              )
            }
          />
          <button
            className="action"
            disabled={!sort}
            onClick={() => sort && setSort({ ...sort, descending: !sort.descending })}
            aria-label={t("Reverse sort order", "정렬 순서 전환")}
          >
            {sort?.descending ? "↓" : "↑"}
          </button>
        </div>
      )}
      {sorted.map((p) => {
        const { role, dept, region, unit, sport } = describe(p);
        return (
          <div key={p.id} className="border-b border-(--line)">
            <button
              className={`person-row text-left hover:bg-(--hover) ${full ? "full" : ""}`}
              aria-pressed={select ? selected?.id === p.id : undefined}
              aria-label={
                select ? t("Preview ", "미리보기 ") + displayName(p, ko) + " · " + role : undefined
              }
              onClick={(event) => (select ? select(p, event.currentTarget) : open(p))}
            >
              <span className="member-name flex items-center gap-2 font-bold">
                <Avatar member={p} />
                <span>
                  {displayName(p, ko)}
                  {p.english && (
                    <small className="block font-normal">{ko ? p.english : p.name}</small>
                  )}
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
                  <span className="person-email">
                    {select ? (
                      p.email || (p.workPhone?.approved && p.workPhone.number) || p.chatUrl ? (
                        <Icon
                          name={p.email ? "mail" : p.workPhone?.approved ? "phone" : "person"}
                          size={19}
                        />
                      ) : (
                        "—"
                      )
                    ) : (
                      p.email
                    )}
                  </span>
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
  const [selected, setSelected] = useState<Employee>();
  const trigger = useRef<HTMLButtonElement>(null);
  const preview = useRef<HTMLElement>(null);
  function select(member: Employee, button: HTMLButtonElement) {
    trigger.current = button;
    setSelected(member);
    requestAnimationFrame(() => {
      preview.current?.querySelector("button")?.focus({ preventScroll: true });
      if (window.innerWidth < 1100) preview.current?.scrollIntoView({ block: "nearest" });
    });
  }
  function close() {
    setSelected(undefined);
    trigger.current?.focus({ preventScroll: window.innerWidth >= 1100 });
  }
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
  const active = selected && results.includes(selected) ? selected : undefined;
  return (
    <div className="directory-layout" data-preview={!!active}>
      <section className="directory-panel">
        <div className="directory-toolbar">
          <h2 role="status" className="directory-count">
            {t(`${results.length} teammates`, `직원 ${results.length}명`)}
          </h2>
          <button
            className="link"
            onClick={() => {
              setFilters({});
              setQuery("");
            }}
          >
            {t("Reset filters", "필터 초기화")}
          </button>
        </div>
        <div className="directory-search">
          <Icon name="search" size={19} />
          <input
            className="control w-full"
            type="search"
            aria-label={t("Search people", "직원 검색")}
            placeholder={t("Search people by name or role", "이름 또는 직책으로 직원 검색")}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div className="directory-filters">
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
        <People members={results} full selected={active} select={select} />
      </section>
      {active && (
        <aside
          ref={preview}
          className="profile-panel card"
          aria-label={t("Quick preview", "빠른 미리보기")}
          onKeyDown={(event) => {
            if (event.key === "Escape") close();
          }}
        >
          <QuickPreview member={active} close={close} />
        </aside>
      )}
    </div>
  );
}

function QuickPreview({ member: p, close }: { member: Employee; close: () => void }) {
  const { t, ko, describe, open, visit } = useDirectory();
  const { role, sport, unit, region } = describe(p);
  const store = storeOf(p);
  const phone = p.workPhone?.approved && p.workPhone.number;
  return (
    <>
      <PanelHeader
        title={t("Quick preview", "빠른 미리보기")}
        closeLabel={t("Close preview", "미리보기 닫기")}
        onClose={close}
      />
      <Avatar member={p} />
      <h2>{displayName(p, ko)}</h2>
      {p.english && <p className="secondary-name">{ko ? p.english : p.name}</p>}
      <p className="profile-role">
        {role}
        {sport !== "—" && " · " + sport}
      </p>
      <div className="preview-identity">
        <p>
          <Icon name={store ? "store" : "org"} />
          {unit}
        </p>
        {region !== "—" && region !== unit && (
          <p>
            <Icon name="pin" />
            {region}
          </p>
        )}
      </div>
      <div className="preview-contacts">
        {p.email && (
          <a className="action" href={"mailto:" + p.email}>
            <Icon name="mail" />
            {p.email}
          </a>
        )}
        {phone && (
          <a className="action" href={"tel:" + phone}>
            <Icon name="phone" />
            {phone}
          </a>
        )}
        {p.chatUrl && (
          <a className="action" href={p.chatUrl} target="_blank" rel="noreferrer">
            {t("Chat", "메신저")}
          </a>
        )}
        {!p.email && !phone && !p.chatUrl && (
          <p className="unavailable">
            {t("No contact information listed", "등록된 연락처가 없습니다")}
          </p>
        )}
      </div>
      <Button variant="primary" onClick={() => open(p)}>
        {t("View Profile", "프로필 보기")}
      </Button>
      {store && (
        <button className="link view-store" onClick={() => visit(store)}>
          {t("View Store", "매장 보기")}
        </button>
      )}
    </>
  );
}
