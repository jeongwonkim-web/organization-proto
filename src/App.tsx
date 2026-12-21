import { useEffect, useState } from "react";
import { type Employee, type Store, stores, storeOf, person, storeLabel } from "./data";
import { Context, displayName } from "./ui";
import { Directory } from "./People";
import { Network, type MapFilter, includesStore } from "./Network";
import { StoreProfile, TeamProfile } from "./Profiles";
import { Icon } from "./Icon";
import Regions from "./Regions";
import DemoSignOn from "./DemoSignOn";

import { Header, Sidebar, sections, type Section, type Recent } from "./Workspace";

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
  const [selected, setSelected] = useState(
    () => store || stores.find((s) => s.id === "L65") || stores[0],
  );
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
        <Sidebar active={active} nav={nav} navigate={navigate} />

        <main className={overview ? "desk map-desk" : "desk"}>
          <Header
            title={title}
            overview={overview}
            recent={recent}
            historyOpen={historyOpen}
            setHistoryOpen={setHistoryOpen}
            setKo={setKo}
            go={go}
          />
          {(member || profile) && (
            <nav className="crumbs" aria-label={t("Breadcrumb", "페이지 경로")}>
              <button onClick={() => (member ? navigate("people") : store && showMap(store))}>
                {member ? nav.people : nav.network}
              </button>
              <Icon name="next" size={14} />
              {member && store && (
                <>
                  <button onClick={() => visit(store)}>{storeLabel(store)}</button>
                  <Icon name="next" size={14} />
                </>
              )}
              <strong>{member ? displayName(member, ko) : store && storeLabel(store)}</strong>
            </nav>
          )}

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
