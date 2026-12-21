import { createContext, useContext, type ReactNode, type ComponentPropsWithoutRef } from "react";
import { Icon } from "./Icon";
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
export function Facts({ rows }: { rows: [string, ReactNode][] }) {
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
  placeholder,
  value,
  onChange,
}: {
  title: string;
  options: [string, string][];
  placeholder?: string;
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
      <option value="">{placeholder || title}</option>
      {options.map(([id, text]) => (
        <option key={id} value={id}>
          {text}
        </option>
      ))}
    </select>
  );
}

export function displayName(p: Employee, ko: boolean) {
  return ko ? p.name : p.english || p.name;
}

export function Avatar({ member: p }: { member: Employee }) {
  if (p.photo) return <img className="initials" src={p.photo} alt="" />;
  return (
    <span className="initials" aria-hidden="true">
      {(p.english || p.name)
        .split(" ")
        .map((word) => word.slice(0, 1))
        .join("")
        .slice(0, 2)}
    </span>
  );
}

export function PanelHeader({
  title,
  closeLabel,
  onClose,
}: {
  title: string;
  closeLabel: string;
  onClose: () => void;
}) {
  return (
    <div className="preview-header">
      <h2>{title}</h2>
      <Button variant="icon-button" aria-label={closeLabel} onClick={onClose}>
        <Icon name="close" size={22} />
      </Button>
    </div>
  );
}

export function Button({
  variant = "action",
  className = "",
  ...props
}: ComponentPropsWithoutRef<"button"> & {
  variant?: "primary" | "action" | "icon-button" | "link";
}) {
  return <button type="button" className={`${variant} ${className}`.trim()} {...props} />;
}

export function Badge({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <span className={`badge ${className}`.trim()}>{children}</span>;
}
