import { useLayoutEffect, useRef, useState } from "react";
import { type Employee, reports, storeOf, leader } from "./data";
import { Avatar, useDirectory } from "./ui";
import { People } from "./People";
import { Icon } from "./Icon";

// Use store membership to group staff with no confirmed reporting line.
function chartParent(p: Employee) {
  if (reports[p.id]) return reports[p.id];
  const store = storeOf(p);
  return store && p.position !== "store" ? leader(store)?.id : undefined;
}

type ChartProps = {
  members: Employee[];
  regional?: boolean;
  onHighlight: (member?: Employee) => void;
};

function Branch({ p, members, regional, onHighlight }: ChartProps & { p: Employee }) {
  const { open, describe, t } = useDirectory();
  const [expanded, setExpanded] = useState(true);
  const children = members.filter((child) => chartParent(child) === p.id);
  const { role, dept, unit } = describe(p);
  const detail =
    p.position === "store" ? (regional ? unit : null) : p.position === "region" ? null : dept;
  return (
    <li>
      <div className="org-node">
        <button
          className="org-member"
          onClick={() => open(p)}
          onPointerEnter={() => onHighlight(p)}
          onPointerLeave={() => onHighlight()}
          onFocus={() => onHighlight(p)}
          onBlur={() => onHighlight()}
        >
          <Avatar member={p} />
          <span>
            <strong>{p.name}</strong>
            <span>{role}</span>
            {detail && <small>{detail}</small>}
          </span>
        </button>
        {children.length > 0 && (
          <button
            className="org-toggle"
            aria-expanded={expanded}
            aria-label={t("Toggle reports", "하위 조직 전환") + " " + p.name}
            onClick={() => setExpanded(!expanded)}
          >
            <Icon name={expanded ? "minus" : "plus"} size={16} />
          </button>
        )}
      </div>
      {expanded && children.length > 0 && (
        <ul>
          {children.map((child) => (
            <Branch
              key={child.id}
              p={child}
              members={members}
              regional={regional}
              onHighlight={onHighlight}
            />
          ))}
        </ul>
      )}
    </li>
  );
}

export function Organization({
  members,
  title,
  regional,
  onHighlight,
}: ChartProps & { title: string }) {
  const { t } = useDirectory();
  const [list, setList] = useState(false),
    [scale, setScale] = useState(100);
  const viewport = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = viewport.current;
    if (!el) return;
    function center() {
      if (!el) return;
      el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
      el.scrollTop = (el.scrollHeight - el.clientHeight) / 2;
    }
    center();
    const observer = new ResizeObserver(center);
    observer.observe(el);
    observer.observe(el.firstElementChild!);
    return () => observer.disconnect();
  }, [list, scale, members.length]);
  const roots = members.filter((p) => !members.some((manager) => manager.id === chartParent(p)));
  return (
    <section className="card teammates">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="heading">
          {title}
          {members.length > 0 && <span className="team-count">{members.length}</span>}
        </h3>
        {members.length > 0 && (
          <div className="org-tools flex gap-1">
            {!list && (
              <div className="org-zoom flex gap-1">
                <button
                  className="action"
                  disabled={scale <= 50}
                  aria-label={t("Zoom out chart", "조직도 축소")}
                  onClick={() => setScale(scale - 10)}
                >
                  <Icon name="minus" size={16} />
                </button>
                <button
                  className="action"
                  title={t("Reset zoom", "확대 비율 초기화")}
                  onClick={() => setScale(100)}
                >
                  {scale}%
                </button>
                <button
                  className="action"
                  disabled={scale >= 160}
                  aria-label={t("Zoom in chart", "조직도 확대")}
                  onClick={() => setScale(scale + 10)}
                >
                  <Icon name="plus" size={16} />
                </button>
              </div>
            )}
            <div className="team-views" role="group" aria-label={t("View", "표시 방식")}>
              <button aria-pressed={!list} onClick={() => setList(false)}>
                {t("Chart", "조직도")}
              </button>
              <button aria-pressed={list} onClick={() => setList(true)}>
                {t("List", "목록")}
              </button>
            </div>
          </div>
        )}
      </div>
      {!members.length ? (
        <p className="empty">{t("No team members listed", "등록된 직원이 없습니다")}</p>
      ) : list ? (
        <People members={members} full={regional} />
      ) : (
        <div ref={viewport} className="org-canvas">
          <ul className="team-flow" style={{ zoom: scale / 100 }}>
            {roots.map((p) => (
              <Branch
                key={p.id}
                members={members}
                p={p}
                regional={regional}
                onHighlight={onHighlight}
              />
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
