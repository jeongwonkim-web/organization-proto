import { useRef, useState, type ReactNode } from "react";
import { assets } from "./assets";
import {
  type Employee,
  type Store,
  atStore,
  leader,
  people,
  person,
  regions,
  reports,
  sports,
  storeOf,
} from "./data";
import { useDirectory, Facts, Avatar } from "./ui";
import { Icon, type IconName } from "./Icon";
import { StoreMap } from "./StoreMap";
import { Organization } from "./Organization";

export function StoreImage({ store }: { store: Store }) {
  return store.image ? (
    <img className="store-photo" src={store.image} alt={store.name} />
  ) : (
    <div className="store-photo no-image">
      <img src={assets.orbit} alt="" />
      <img src={assets.logo} alt="Decathlon" />
    </div>
  );
}

export function StoreTitle({ store, hero = false }: { store: Store; hero?: boolean }) {
  const { label, t } = useDirectory();
  const status = [store.code, store.popupEnded && t("Pop-up ended", "팝업 종료"), store.popupEnded]
    .filter(Boolean)
    .join(" · ");
  return (
    <div className="store-heading">
      <div>
        {status && <small>{status}</small>}
        <h2>{store.english}</h2>
        <p className="kr">{store.name}</p>
      </div>
      {!hero && store.region && <span className="region-tag">{label(regions[store.region])}</span>}
    </div>
  );
}

export function Sports({ store }: { store: Store }) {
  const { label, t } = useDirectory();
  return (
    <div className="chips">
      {store.sports?.length ? (
        store.sports.map((sport) => <span key={sport}>{label(sports[sport])}</span>)
      ) : (
        <small>{t("No sports listed", "등록된 스포츠가 없습니다")}</small>
      )}
    </div>
  );
}

export function Stat({ icon, title, value }: { icon: IconName; title: string; value?: ReactNode }) {
  return (
    <div className="fact">
      <span className="icon-well">
        <Icon name={icon} />
      </span>
      <div>
        <small>{title}</small>
        <strong>{value || "—"}</strong>
      </div>
    </div>
  );
}

export function Contact({ member: p, highlighted }: { member: Employee; highlighted?: boolean }) {
  const { open, t, describe } = useDirectory();
  const { role, sport } = describe(p);
  return (
    <div className="contact" data-highlighted={highlighted || undefined}>
      <button onClick={() => open(p)}>
        <Avatar member={p} />
        <span>
          <small>
            {role}
            {p.sports.length > 0 && " · " + sport}
          </small>
          <strong>
            {p.name} {p.english && <span>{p.english}</span>}
          </strong>
        </span>
      </button>
      {p.email ? (
        <a
          className="email"
          aria-label={t("Email ", "이메일 보내기 ") + p.name}
          title={p.email}
          href={"mailto:" + p.email}
        >
          <Icon name="mail" size={17} />
          <span>{p.email}</span>
        </a>
      ) : (
        <button aria-label={t("Profile ", "프로필 ") + p.name} onClick={() => open(p)}>
          <Icon name="next" size={18} />
        </button>
      )}
    </div>
  );
}

function directionsUrl(store: Store) {
  const [lon, lat] = store.coordinates;
  return `https://map.kakao.com/link/to/${encodeURIComponent("데카트론 " + store.name)},${lat},${lon}`;
}

export function Directions({ store }: { store: Store }) {
  const { t } = useDirectory();
  return (
    <a className="action directions" target="_blank" rel="noreferrer" href={directionsUrl(store)}>
      <Icon name="pin" size={15} />
      {t("Directions", "길찾기")}
    </a>
  );
}

function StoreGallery({ store }: { store: Store }) {
  const { t } = useDirectory();
  const viewer = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  const photos = [...(store.gallery || [])];
  if (store.image && !photos.some((photo) => photo.src === store.image))
    photos.push({ src: store.image, alt: store.name });
  const address = store.location || store.address;
  function step(by: number) {
    setIndex((current) => (current + by + photos.length) % photos.length);
  }
  return (
    <section className="card store-hero">
      <div
        className="store-gallery"
        data-single={photos.length === 1 || undefined}
        data-six={photos.length === 6 || undefined}
      >
        <div className="store-identity">
          <StoreTitle store={store} hero />
          {address && (
            <a
              className="store-hero-address"
              href={directionsUrl(store)}
              target="_blank"
              rel="noreferrer"
              aria-label={t(`Directions to ${address}`, `${address} 길찾기`)}
            >
              <Icon name="pin" size={17} />
              <span>{address}</span>
            </a>
          )}
        </div>
        {photos.length ? (
          photos.map((photo, i) => (
            <button
              key={photo.src}
              className="gallery-photo"
              aria-label={t(
                `Enlarge photo ${i + 1} of ${photos.length}`,
                `매장 사진 ${i + 1} 크게 보기`,
              )}
              onClick={() => {
                setIndex(i);
                viewer.current?.showModal();
              }}
            >
              <img className="store-photo" src={photo.src} alt={photo.alt} />
              <span>
                <Icon name="plus" />
              </span>
            </button>
          ))
        ) : (
          <img className="gallery-logo" src={assets.logo} alt="Decathlon" />
        )}
      </div>
      {photos.length > 0 && (
        <dialog
          ref={viewer}
          className="photo-viewer"
          aria-label={t("Store photos", "매장 사진")}
          onClick={(event) => {
            if (event.target === event.currentTarget) viewer.current?.close();
          }}
          onKeyDown={(event) => {
            if (event.key === "ArrowLeft") step(-1);
            if (event.key === "ArrowRight") step(1);
          }}
        >
          <img src={photos[index].src} alt={photos[index].alt} />
          {photos[index]?.source && (
            <a
              className="photo-credit"
              href={photos[index].source}
              target="_blank"
              rel="noreferrer"
            >
              {t("Photo source", "사진 출처")}
            </a>
          )}
          <button
            className="viewer-close"
            aria-label={t("Close", "닫기")}
            onClick={() => viewer.current?.close()}
          >
            <Icon name="close" size={24} />
          </button>
          {photos.length > 1 && (
            <div className="viewer-nav">
              <button aria-label={t("Previous photo", "이전 사진")} onClick={() => step(-1)}>
                <Icon name="next" size={24} />
              </button>
              <span aria-live="polite">
                {index + 1} / {photos.length}
              </span>
              <button aria-label={t("Next photo", "다음 사진")} onClick={() => step(1)}>
                <Icon name="next" size={24} />
              </button>
            </div>
          )}
        </dialog>
      )}
    </section>
  );
}

export function StoreProfile({ store: s }: { store: Store }) {
  const { t } = useDirectory();
  const team = atStore(s);
  const [all, setAll] = useState(false);
  const [highlighted, setHighlighted] = useState<Employee>();
  const contacts = team.filter(
    (p) => p.keyContact || p.position === "manager" || p.position === "store",
  );
  return (
    <div className="profile-layout">
      <StoreGallery store={s} />
      <div className="store-team">
        <Organization title={t("Teammates", "팀원")} members={team} onHighlight={setHighlighted} />
        {team.length > 0 && (
          <section className="card contacts">
            <div className="section-head">
              <h3>
                {all || !contacts.length
                  ? t("Teammates", "팀원")
                  : t("Key Contacts", "주요 연락처")}
              </h3>
              {contacts.length > 0 && contacts.length < team.length && (
                <button className="link" onClick={() => setAll(!all)}>
                  {all ? t("Key contacts", "주요 연락처") : t("View all", "전체 보기")}
                </button>
              )}
            </div>
            {(all || !contacts.length ? team : contacts).map((p) => (
              <Contact key={p.id} member={p} highlighted={highlighted?.id === p.id} />
            ))}
          </section>
        )}
      </div>
    </div>
  );
}

function StaffBranch({
  member: p,
  group,
  current,
}: {
  member: Employee;
  group: Employee[];
  current: Employee;
}) {
  const { open, t, describe } = useDirectory();
  const [expanded, setExpanded] = useState(true);
  const children = group.filter((child) => reports[child.id] === p.id);
  const { role, sport } = describe(p);
  return (
    <li>
      <div>
        {children.length > 0 && (
          <button
            aria-label={t("Toggle reports for ", "하위 조직 전환 ") + p.name}
            aria-expanded={expanded}
            onClick={() => setExpanded(!expanded)}
          >
            <Icon name={expanded ? "minus" : "plus"} size={15} />
          </button>
        )}
        <button
          className="staff-row"
          aria-current={current.id === p.id || undefined}
          onClick={() => open(p)}
        >
          <Icon name="person" size={18} />
          <strong>{p.name}</strong>
          <span>{p.sports.length ? sport : role}</span>
        </button>
      </div>
      {expanded && children.length > 0 && (
        <ul>
          {children.map((child) => (
            <StaffBranch key={child.id} member={child} group={group} current={current} />
          ))}
        </ul>
      )}
    </li>
  );
}

function StaffTree({ member: p }: { member: Employee }) {
  const { t } = useDirectory();
  const store = storeOf(p);
  const team = store ? atStore(store) : people.filter((member) => !member.store);
  const roots = team.filter((member) => !team.some((other) => other.id === reports[member.id]));
  const [expanded, setExpanded] = useState(true);
  const leaders = roots.filter((m) => m.position === "sport");
  const grouped = leaders.length > 0;
  const rows = (members: Employee[]) =>
    members.map((m) => <StaffBranch key={m.id} member={m} group={team} current={p} />);
  return (
    <ul className="staff-tree">
      {rows(roots.filter((m) => m.position !== "sport"))}
      {grouped && (
        <li>
          <div>
            <button aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
              <Icon name={expanded ? "minus" : "plus"} size={16} />
              {t("Sport Leaders", "스포츠 리더")} · {leaders.length}
            </button>
          </div>
          {expanded && <ul>{rows(leaders)}</ul>}
        </li>
      )}
    </ul>
  );
}

export function TeamProfile({
  member: p,
  showMap,
  directory,
}: {
  member: Employee;
  showMap: (s: Store) => void;
  directory: () => void;
}) {
  const { open, t, label, visit, describe } = useDirectory();
  const s = storeOf(p);
  const { unit, role, sport, dept, region } = describe(p);
  const boss = person(reports[p.id]);
  const manager = s && leader(s);
  const supervisor = boss || (manager !== p ? manager : undefined);
  const children = people.filter((member) => reports[member.id] === p.id);
  return (
    <div className="team-layout">
      <section className="card team-sidebar">
        {s && (
          <>
            <button className="team-store" onClick={() => visit(s)}>
              <StoreImage store={s} />
              <div>
                {s.code && <small>{s.code}</small>}
                <h2>{s.english}</h2>
                <p className="kr">{s.name}</p>
              </div>
              <Icon name="arrow" />
            </button>
            <div className="team-location">
              <button className="text-left" onClick={() => showMap(s)}>
                <strong>
                  <Icon name="pin" size={18} />
                  {t("Store Location", "매장 위치")}
                </strong>
                {s.address}
                <br />
                {s.location}
              </button>
              <StoreMap locator selected={s} select={visit} />
            </div>
          </>
        )}
        <h3>
          <Icon name="org" />
          {t("Teammates", "팀원")}
        </h3>
        <StaffTree key={s?.id || "hq"} member={p} />
      </section>
      <section className="card employee">
        <div className="employee-head">
          <Avatar member={p} />
          <div>
            <h2>
              {p.name} <span>{p.english}</span>
            </h2>
            <div className="chips">
              <span>{role}</span>
              {p.sports.length > 0 && <span>{sport}</span>}
            </div>
            <small>
              <Icon name={s ? "store" : "org"} size={16} />
              {unit}
            </small>
          </div>
          <div className="employee-actions">
            {p.email && (
              <a className="primary" href={"mailto:" + p.email}>
                <Icon name="mail" size={18} />
                {t("Contact", "연락하기")}
              </a>
            )}
            {p.chatUrl && (
              <a className="action" href={p.chatUrl} target="_blank" rel="noreferrer">
                {t("Chat", "메신저")}
              </a>
            )}
            {p.workPhone?.approved && p.workPhone.number && (
              <a className="action" href={"tel:" + p.workPhone.number}>
                {t("Call", "전화")}
              </a>
            )}
            <button className="action" onClick={() => (s ? visit(s) : directory())}>
              <Icon name={s ? "store" : "people"} size={16} />
              {s ? t("Back to Store", "매장으로 돌아가기") : t("People Directory", "직원 명부")}
            </button>
          </div>
        </div>
        <section>
          <h3>
            <Icon name="person" />
            {t("Profile", "기본 정보")}
          </h3>
          <Facts
            rows={[
              [t("Name", "이름"), [p.name, p.english].filter(Boolean).join(" · ")],
              [t("Role", "직책"), role],
              [t("Department", "부서"), dept],
              [t("Sport", "담당 스포츠"), sport],
              [t("Store / HQ", "매장 / 본사"), unit],
              [t("Region", "지역"), region],
              [t("Work Email", "업무 이메일"), p.email],
              [
                t("Work Phone", "업무 전화"),
                p.workPhone?.approved ? p.workPhone.number : undefined,
              ],
              ...(p.responsibilities
                ? [
                    [
                      t("Responsibilities", "담당 업무"),
                      p.responsibilities.map(label).join(" · "),
                    ] as [string, string],
                  ]
                : []),
            ]}
          />
        </section>
        <section>
          <h3>
            <Icon name="org" />
            {boss || children.length
              ? t("Reporting Line", "보고 체계")
              : t("Store Team", "매장 팀")}
          </h3>
          <div className="report-line">
            {supervisor && (
              <>
                <button onClick={() => open(supervisor)}>
                  <strong>{supervisor.name}</strong>
                  {describe(supervisor).role}
                </button>
                {boss ? <Icon name="arrow" /> : <span>·</span>}
              </>
            )}
            <div>
              <strong>{p.name}</strong>
              {role}
            </div>
          </div>
          {children.map((child) => (
            <Contact member={child} key={child.id} />
          ))}
        </section>
      </section>
    </div>
  );
}
