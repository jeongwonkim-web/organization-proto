import { assets } from "./assets";
import { Icon } from "./Icon";
import Search from "./Search";
import { useDirectory } from "./ui";

export const sections = ["network", "people", "regions"] as const;
export type Section = (typeof sections)[number];
export type Recent = { path: string; title: string };

export function Sidebar({
  active,
  nav,
  navigate,
}: {
  active: Section;
  nav: Record<Section, string>;
  navigate: (id: Section) => void;
}) {
  const { t } = useDirectory();
  return (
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
        Move People Through the Wonders of Sport
      </p>
    </aside>
  );
}

export function Header({
  title,
  overview,
  recent,
  historyOpen,
  setHistoryOpen,
  setKo,
  go,
}: {
  title: string;
  overview: boolean;
  recent: Recent[];
  historyOpen: boolean;
  setHistoryOpen: (open: boolean) => void;
  setKo: (ko: boolean) => void;
  go: (path: string) => void;
}) {
  const { t, ko } = useDirectory();
  return (
    <header className="masthead">
      <div className="page-copy">
        <h1>{title}</h1>
        {overview && (
          <p className="page-subtitle">{t("Korea retail network", "한국 리테일 네트워크")}</p>
        )}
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
                <p className="empty">{t("No recent profiles", "최근 본 프로필이 없습니다")}</p>
              )}
            </div>
          )}
        </div>
        <div className="round language-switch" role="group" aria-label={t("Language", "언어")}>
          <button aria-label="한국어" aria-pressed={ko} onClick={() => setKo(true)}>
            KO
          </button>
          <span aria-hidden="true">|</span>
          <button aria-label="English" aria-pressed={!ko} onClick={() => setKo(false)}>
            EN
          </button>
        </div>
      </div>
    </header>
  );
}
