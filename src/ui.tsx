import { createContext, useContext } from "react";
import {
  storeLabel,
  type Employee,
  type Store,
  departments,
  positions,
  sports,
  regions,
  regionOf,
  storeOf,
} from "./data";
export const Context = createContext({
  ko: false,
  open: (_p: Employee) => {},
  visit: (_s: Store) => {},
});
export function useDirectory() {
  const ctx = useContext(Context);
  const t = (en: string, ko: string) => (ctx.ko ? ko : en);
  const label = (pair: string[]) => pair[Number(ctx.ko)];
  const sportNames = (item: Employee | Store) =>
    item.sports?.map((id) => label(sports[id])).join(" · ") || "—";
  function describe(p: Employee) {
    const s = storeOf(p),
      r = regionOf(p);
    return {
      role: label(positions[p.position]),
      dept: label(departments[p.department]),
      region: r ? label(regions[r]) : "—",
      unit: s ? storeLabel(s) : r ? label(regions[r]) : label(departments[p.department]),
      sport: sportNames(p),
    };
  }
  return { ...ctx, t, label, describe, sportNames };
}
export function Facts({ rows }: { rows: [string, string | undefined][] }) {
  return (
    <dl className="text-sm">
      {rows.map(([title, value]) => (
        <div key={title} className="grid grid-cols-[38%_1fr] gap-2 border-b border-(--line) py-2.5">
          <dt className="text-(--muted)">{title}</dt>
          <dd className="wrap-anywhere">{value || "—"}</dd>
        </div>
      ))}
    </dl>
  );
}
export function Choose({
  title,
  options,
  value,
  onChange,
}: {
  title: string;
  options: [string, string][];
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <select
      className="control"
      aria-label={title}
      value={value}
      onChange={(e) => onChange(e.target.value)}
    >
      <option value="">{title}</option>
      {options.map(([id, text]) => (
        <option key={id} value={id}>
          {text}
        </option>
      ))}
    </select>
  );
}

export function Avatar({ member: p }: { member: Employee }) {
  if (p.photo) return <img className="initials" src={p.photo} alt="" />;
  return (
    <span className="initials" aria-hidden="true">
      {(p.english || p.name.replace(/^Demo /, ""))
        .split(" ")
        .map((word) => word.slice(0, 1))
        .join("")
        .slice(0, 2)}
    </span>
  );
}
