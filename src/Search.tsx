import { useState } from "react";
import { assets } from "./assets";
import { people, stores, storeLabel, matchPerson, matchStore } from "./data";
import { useDirectory } from "./ui";

export default function Search() {
  const { open, visit, t, describe } = useDirectory();
  const [query, setQuery] = useState("");
  const locations = stores.filter((s) => matchStore(s, query));
  const staff = people.filter((p) => matchPerson(p, query));
  const title = t("Search stores, people or regions", "매장, 직원, 지역 검색");
  return (
    <div
      className="search-box relative min-w-0 flex-1"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setQuery("");
      }}
      onKeyDown={(e) => {
        if (e.nativeEvent.isComposing) return;
        const input = e.currentTarget.querySelector("input");
        if (e.key === "Escape") {
          setQuery("");
          input?.focus();
        }
        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
          const entries = Array.from(
            e.currentTarget.querySelectorAll<HTMLElement>("input, button"),
          );
          const current = entries.indexOf(e.target as HTMLElement);
          e.preventDefault();
          entries[
            (current + (e.key === "ArrowDown" ? 1 : -1) + entries.length) % entries.length
          ]?.focus();
        }
        if (e.key === "Enter" && e.target instanceof HTMLInputElement)
          e.currentTarget.querySelector("button")?.click();
      }}
    >
      <img src={assets.searchIcon} width={21} height={21} alt="" />
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="w-full"
        placeholder={t("Search", "검색")}
        aria-label={title}
      />
      {query.trim() && (
        <div
          className="absolute inset-x-0 top-[52px] z-50 max-h-[50dvh] overflow-auto card text-sm"
          onMouseDown={(e) => e.preventDefault()}
        >
          {locations.length > 0 && (
            <h3 className="table-head px-4 py-2 font-bold">
              {t("Stores", "매장")} · {locations.length}
            </h3>
          )}
          {locations.map((s) => (
            <button
              key={s.id}
              className="result"
              onClick={() => {
                setQuery("");
                visit(s);
              }}
            >
              <span>
                <strong className="block">{storeLabel(s)}</strong>
                <small className="kr">
                  {s.name} · {s.location}
                </small>
              </span>
              {s.popupEnded && <strong className="shrink-0">{t("Ended", "종료")}</strong>}
            </button>
          ))}
          {staff.length > 0 && (
            <h3 className="table-head px-4 py-2 font-bold">
              {t("People", "직원")} · {staff.length}
            </h3>
          )}
          {staff.map((p) => (
            <button
              key={p.id}
              className="result"
              onClick={() => {
                setQuery("");
                open(p);
              }}
            >
              <span>
                <strong className="block">
                  {p.name} {p.english}
                </strong>
                {describe(p).role}
              </span>
              {describe(p).unit}
            </button>
          ))}
          {!staff.length && !locations.length && (
            <p className="empty">{t("No results", "검색 결과가 없습니다")}</p>
          )}
        </div>
      )}
    </div>
  );
}
