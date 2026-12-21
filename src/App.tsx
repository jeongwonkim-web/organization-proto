import { useEffect, useState } from "react";
import { assets } from "./assets";
import { type Employee, type Store, stores, storeOf, person, storeLabel } from "./data";
import { Context } from "./ui";
import { Directory } from "./People";
import { Network, type MapFilter, includesStore } from "./Network";
import { StoreProfile, TeamProfile } from "./Profiles";
import { Icon } from "./Icon";
import Regions from "./Regions";
import Search from "./Search";
import DemoSignOn from "./DemoSignOn";

const sections = ["network", "people", "regions"] as const;
type Section = (typeof sections)[number];
type Recent = { path: string; title: string };

function route() {
  const [requested, id] = window.location.hash.slice(1).split("/");
  const page = requested === "org" ? (id ? "store" : "people") : requested;
  const member = page === "person" && id ? person(id) : undefined;
  const store = member ? storeOf(member) : stores.find((s) => s.id === id);
  const profile = page === "store" && store;
  const section = sections.find((key) => key === page) || "network";
  return { signOn: !requested, member, profile, section, store };
}

export default function App() {
  const [ko, setKo] = useState(false);
  const t = (en: string, kr: string) => (ko ? kr : en);
  const [{ signOn, member, profile, section, store }, setRoute] = useState(route);
  const [selected, setSelected] = useState(() => store || stores[0]);
  const [filter, setFilter] = useState<MapFilter>("");
  const [recent, setRecent] = useState<Recent[]>([]);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [reset, setReset] = useState(0);

  useEffect(() => {
    document.documentElement.lang = !signOn && ko ? "ko" : "en";
  }, [ko, signOn]);
  useEffect(() => {
    function sync() {
      const next = route();
      setRoute(next);
      setHistoryOpen(false);
      if (next.store) {
        const location = next.store;
        setSelected(location);
        setFilter((previous) => (includesStore(previous, location) ? previous : ""));
      }
      window.scrollTo({ top: 0, behavior: "instant" });
    }
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  useEffect(() => {
    if (!member && !store) return;
    const path = window.location.hash.slice(1);
    const title = member ? member.name : storeLabel(store!);
    setRecent((items) =>
      [{ path, title }, ...items.filter((item) => item.path !== path)].slice(0, 6),
    );
  }, [member, store]);
  function go(path: string) {
    setHistoryOpen(false);
    window.location.hash = path;
  }
  const visit = (s: Store) => go("store/" + s.id);
  const open = (p: Employee) => go("person/" + p.id);
  function showMap(location: Store) {
    setReset((value) => value + 1);
    go("network/" + location.id);
  }
  function navigate(id: Section) {
    if (id === "network") {
      setFilter("");
      setReset((value) => value + 1);
    }
    go(id);
  }

  if (signOn) {
    return <DemoSignOn enter={() => navigate("network")} />;
  }

  const nav: Record<Section, string> = {
    network: t("Store Map", "매장 지도"),
    people: t("People Directory", "직원 명부"),
    regions: t("Regions", "지역"),
  };
  const active = member ? "people" : section;
  const overview = !member && !profile && section === "network";
  const title = member
    ? t("Teammate Profile", "팀원 프로필")
    : profile
      ? t("Store Profile", "매장 프로필")
      : nav[section];
  return (
    <Context.Provider value={{ ko, open, visit }}>
      <div className="workspace">
        <aside className="rail">
          <img className="rail-orbit" src={assets.orbit} alt="" />
          <button className="brand" onClick={() => navigate("network")}>
            <img src={assets.logo} alt="Decathlon" />
          </button>
          <nav aria-label={t("Primary navigation", "주 메뉴")}>
            {sections.map((id) => (
              <button
                key={id}
                aria-current={active === id ? "page" : undefined}
                onClick={() => navigate(id)}
              >
                <img src={assets.navigation[id]} width={23} height={23} alt="" />
                {nav[id]}
              </button>
            ))}
          </nav>
          <p className="motto" lang="en">
            Move
            <br />
            People
            <br />
            Through
            <br />
            the Wonders
            <br />
            of Sport
          </p>
        </aside>

        <main className="desk">
          <header className="masthead">
            <div className="page-copy">
              {(member || profile) && (
                <nav className="crumbs" aria-label={t("Breadcrumb", "페이지 경로")}>
                  <button onClick={() => (store ? showMap(store) : navigate("people"))}>
                    <Icon name="home" size={16} />
                    {store ? nav.network : nav.people}
                  </button>
                  <Icon name="next" size={14} />
                  {member && store && (
                    <>
                      <button onClick={() => visit(store)}>{storeLabel(store)}</button>
                      <Icon name="next" size={14} />
                    </>
                  )}
                  <strong>{member?.name || (store && storeLabel(store))}</strong>
                </nav>
              )}
              <h1>{title}</h1>
            </div>
            <div className="utilities">
              <Search />
              <div
                className="relative"
                onBlur={(event) => {
                  if (!event.currentTarget.contains(event.relatedTarget)) setHistoryOpen(false);
                }}
                onKeyDown={(event) => {
                  if (event.key === "Escape") setHistoryOpen(false);
                }}
              >
                <button
                  className="round"
                  aria-expanded={historyOpen}
                  title={t("Recently viewed", "최근 본 항목")}
                  aria-label={t("Recently viewed", "최근 본 항목")}
                  onClick={() => setHistoryOpen(!historyOpen)}
                >
                  <Icon name="history" />
                </button>
                {historyOpen && (
                  <div className="recents">
                    <strong>{t("Recently viewed", "최근 본 항목")}</strong>
                    {recent.length ? (
                      recent.map((item) => (
                        <button key={item.path} className="result" onClick={() => go(item.path)}>
                          {item.title}
                          <Icon name="next" size={14} />
                        </button>
                      ))
                    ) : (
                      <p className="empty">
                        {t("No recent profiles", "최근 본 프로필이 없습니다")}
                      </p>
                    )}
                  </div>
                )}
              </div>
              <div className="round language-switch" role="group" aria-label={t("Language", "언어")}>
                <button aria-label="한국어" aria-pressed={ko} onClick={() => setKo(true)}>KO</button>
                <span aria-hidden="true">|</span>
                <button aria-label="English" aria-pressed={!ko} onClick={() => setKo(false)}>EN</button>
              </div>
            </div>
          </header>
          {overview && (
            <Network
              key={reset}
              selected={selected}
              select={setSelected}
              filter={filter}
              changeFilter={setFilter}
              navigate={navigate}
            />
          )}
          {profile && <StoreProfile key={profile.id} store={profile} />}
          {member && (
            <TeamProfile member={member} showMap={showMap} directory={() => navigate("people")} />
          )}
          {section === "people" && <Directory />}
          {section === "regions" && <Regions />}
        </main>
      </div>
    </Context.Provider>
  );
}
