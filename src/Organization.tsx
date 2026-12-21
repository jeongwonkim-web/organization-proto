import { useLayoutEffect, useRef, useState } from "react";
import { type Employee, reports, storeOf, leader } from "./data";
import { Avatar, useDirectory, displayName, Badge, Button } from "./ui";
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
  const { open, describe, t, ko } = useDirectory();
  const [expanded, setExpanded] = useState(true);
  const children = members.filter((child) => chartParent(child) === p.id);
  const { role, dept, unit, sport } = describe(p);
  const grouped = !reports[p.id] && !!chartParent(p);
  const detail =
    p.position === "store"
      ? regional
        ? unit
        : null
      : p.position === "region"
        ? null
        : sport !== "—"
          ? sport
          : dept;
  return (
    <li>
      <div className="org-node" data-position={p.position}>
        <button
          className="org-member"
          title={
            grouped
              ? t(
                  "Grouped by store membership · reporting line unconfirmed",
                  "소속 매장 기준 그룹 · 보고 관계 미확인",
                )
              : undefined
          }
          aria-description={
            grouped
              ? t(
                  "Grouped by store membership; reporting line unconfirmed",
                  "소속 매장 기준 그룹, 보고 관계 미확인",
                )
              : undefined
          }
          onClick={() => open(p)}
          onPointerEnter={() => onHighlight(p)}
          onPointerLeave={() => onHighlight()}
          onFocus={() => onHighlight(p)}
          onBlur={() => onHighlight()}
        >
          <Avatar member={p} />
          <span>
            <strong>{displayName(p, ko)}</strong>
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
    [scale, setScale] = useState<number | null>(null),
    [fit, setFit] = useState(100);
  const zoom = scale ?? fit;
  const viewport = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; left: number; top: number } | null>(null);
  useLayoutEffect(() => {
    const el = viewport.current;
    if (!el) return;
    function center() {
      if (!el) return;
      const tree = el.firstElementChild as HTMLElement;
      if (!tree) return;
      const style = getComputedStyle(el);
      const availableWidth =
        el.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
      const availableHeight =
        el.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
      setFit(
        Math.max(
          50,
          Math.min(
            100,
            Math.floor(
              100 *
                Math.min(availableWidth / tree.offsetWidth, availableHeight / tree.offsetHeight),
            ),
          ),
        ),
      );
      el.scrollLeft = Math.max(0, (el.scrollWidth - el.clientWidth) / 2);
      el.scrollTop = 0;
    }
    center();
    const observer = new ResizeObserver(center);
    observer.observe(el);
    if (el.firstElementChild) observer.observe(el.firstElementChild);
    return () => observer.disconnect();
  }, [list, zoom, members.length]);
  const roots = members.filter((p) => !members.some((manager) => manager.id === chartParent(p)));
  return (
    <section className="card teammates">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="heading">
          {title}
          {members.length > 0 && <Badge className="team-count">{members.length}</Badge>}
        </h3>
        {members.length > 0 && (
          <div className="org-tools flex gap-1">
            {!list && (
              <div className="org-zoom flex gap-1">
                <Button
                  disabled={zoom <= 50}
                  aria-label={t("Zoom out chart", "조직도 축소")}
                  onClick={() => setScale(Math.max(50, zoom - 10))}
                >
                  <Icon name="minus" size={16} />
                </Button>
                <Button title={t("Reset zoom", "확대 비율 초기화")} onClick={() => setScale(null)}>
                  {zoom}%
                </Button>
                <Button
                  disabled={zoom >= 160}
                  aria-label={t("Zoom in chart", "조직도 확대")}
                  onClick={() => setScale(Math.min(160, zoom + 10))}
                >
                  <Icon name="plus" size={16} />
                </Button>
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
        <div className="chart-empty empty">
          <Icon name="org" size={30} />
          <strong>{t("No team members listed", "등록된 직원이 없습니다")}</strong>
          <p>
            {t(
              "Team structure and contacts will appear when available.",
              "팀원 정보가 등록되면 조직도와 연락처가 표시됩니다.",
            )}
          </p>
        </div>
      ) : list ? (
        <People members={members} full={regional} />
      ) : (
        <div
          ref={viewport}
          className="org-canvas"
          tabIndex={0}
          aria-label={t(
            "Organization chart. Scroll or drag to move.",
            "조직도. 스크롤하거나 끌어서 이동합니다.",
          )}
          onPointerDown={(event) => {
            const el = event.currentTarget;
            if (
              event.pointerType !== "mouse" ||
              event.button !== 0 ||
              (event.target as HTMLElement).closest("button")
            )
              return;
            if (el.scrollWidth <= el.clientWidth && el.scrollHeight <= el.clientHeight) return;
            drag.current = {
              x: event.clientX,
              y: event.clientY,
              left: el.scrollLeft,
              top: el.scrollTop,
            };
            el.setPointerCapture(event.pointerId);
            el.dataset.dragging = "";
          }}
          onPointerMove={(event) => {
            const start = drag.current;
            if (!start) return;
            event.currentTarget.scrollLeft = start.left + start.x - event.clientX;
            event.currentTarget.scrollTop = start.top + start.y - event.clientY;
          }}
          onLostPointerCapture={(event) => {
            drag.current = null;
            delete event.currentTarget.dataset.dragging;
          }}
        >
          <ul className="team-flow" style={{ zoom: zoom / 100 }}>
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
