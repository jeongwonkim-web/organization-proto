import { useMemo, useState } from "react";

const A = "/assets";

const assets = {
  logo: `${A}/099f13056b8ebdb5.svg`,
  orbit: `${A}/c9324569164ce3f8.svg`,
  topOrbit: `${A}/5ee5fbf196841f01.svg`,
  mapIcon: `${A}/8d5b4324d167b0df.svg`,
  orgIcon: `${A}/223d29ab444bf328.svg`,
  peopleIcon: `${A}/152bd8c520b52758.svg`,
  regionsIcon: `${A}/00e57d5389795a9f.svg`,
  searchIcon: `${A}/8470d3375c9af3aa.svg`,
  account: `${A}/8f0f5b3b989dbd58.svg`,
  user: `${A}/ff95ee8ea734206d.svg`,
  map: `${A}/29f31ab7df8023dd.svg`,
  connector: `${A}/5311f9ad6975eebb.svg`,
  hero: `${A}/30b77fd41f218774.png`,
  leader: `${A}/e278372d4ecf2584.svg`,
  manager: `${A}/8a6090f75cf8f23a.svg`,
  sport: `${A}/472e2199ca7e4743.svg`,
  avatar: `${A}/9173249f127b3fcb.svg`,
};

const regionShapes = [
  { src: "301df88a33a78966.svg", className: "left-[15.39%] top-[11.61%] w-[40.32%] h-[20.51%]" },
  { src: "4c201e434798309b.svg", className: "left-[2.73%] top-[23.19%] w-[25.51%] h-[34.66%]" },
  { src: "2d65cac87e47b6ae.svg", className: "left-[27.44%] top-[18.51%] w-[50.01%] h-[36%]" },
  { src: "8c25cf623dc38cc2.svg", className: "left-[72.56%] top-[35.2%] w-[16.78%] h-[14.71%]" },
  { src: "40966d0d0e0b2215.svg", className: "left-[57.07%] top-[49.98%] w-[20.15%] h-[17.46%]" },
  { src: "942ae4988353fc43.svg", className: "left-[55.4%] top-[63.15%] w-[41.76%] h-[33.49%]" },
];

type Store = {
  name: string;
  english: string;
  code: string;
  region: "North Region" | "South Region";
  left: number;
  top: number;
  pin: string;
  address: string;
};

const stores: Store[] = [
  {
    name: "운정점",
    english: "Unjeong Store",
    code: "L51",
    region: "North Region",
    left: 21.7,
    top: 5.6,
    pin: "307c274eb13472fa.svg",
    address: "경기 파주시",
  },
  {
    name: "고양점",
    english: "Goyang Store",
    code: "L52",
    region: "North Region",
    left: 27.6,
    top: 11.2,
    pin: "5f690f56f030eb12.svg",
    address: "경기 고양시",
  },
  {
    name: "일산점",
    english: "Ilsan Store",
    code: "L53",
    region: "North Region",
    left: 21.4,
    top: 15,
    pin: "5f690f56f030eb12.svg",
    address: "경기 고양시",
  },
  {
    name: "김포공항점",
    english: "Gimpo Airport Store",
    code: "L54",
    region: "North Region",
    left: 31.5,
    top: 31.2,
    pin: "b8b29b12562d8988.svg",
    address: "서울 강서구",
  },
  {
    name: "월계점",
    english: "Wolgye Store",
    code: "L55",
    region: "North Region",
    left: 61.2,
    top: 21.5,
    pin: "b8b29b12562d8988.svg",
    address: "서울 노원구",
  },
  {
    name: "동대문점",
    english: "Dongdaemun Store",
    code: "L56",
    region: "North Region",
    left: 51.7,
    top: 29.3,
    pin: "b8b29b12562d8988.svg",
    address: "서울 중구",
  },
  {
    name: "청량리점",
    english: "Cheongnyangni Store",
    code: "L65",
    region: "North Region",
    left: 58.9,
    top: 31.2,
    pin: "88e66faee484548c.svg",
    address: "서울 동대문구 왕산로 214",
  },
  {
    name: "용산점",
    english: "Yongsan Store",
    code: "L57",
    region: "North Region",
    left: 46.1,
    top: 32.2,
    pin: "b8b29b12562d8988.svg",
    address: "서울 용산구",
  },
  {
    name: "구의점",
    english: "Guui Store",
    code: "L58",
    region: "North Region",
    left: 64.5,
    top: 34.5,
    pin: "88e66faee484548c.svg",
    address: "서울 광진구",
  },
  {
    name: "하남점",
    english: "Hanam Store",
    code: "L59",
    region: "North Region",
    left: 83.6,
    top: 37,
    pin: "88e66faee484548c.svg",
    address: "경기 하남시",
  },
  {
    name: "강남플래그십",
    english: "Gangnam Flagship",
    code: "L60",
    region: "South Region",
    left: 48.4,
    top: 43.3,
    pin: "2aac5b477e753f55.svg",
    address: "서울 강남구",
  },
  {
    name: "코엑스점",
    english: "COEX Store",
    code: "L61",
    region: "South Region",
    left: 59.3,
    top: 43.3,
    pin: "1a0d3dfd47ce318e.svg",
    address: "서울 강남구",
  },
  {
    name: "잠실점",
    english: "Jamsil Store",
    code: "L62",
    region: "South Region",
    left: 66.7,
    top: 44.1,
    pin: "1a0d3dfd47ce318e.svg",
    address: "서울 송파구",
  },
  {
    name: "성남점",
    english: "Seongnam Store",
    code: "L63",
    region: "South Region",
    left: 65.8,
    top: 57,
    pin: "1a0d3dfd47ce318e.svg",
    address: "경기 성남시",
  },
  {
    name: "수원점",
    english: "Suwon Store",
    code: "L64",
    region: "South Region",
    left: 51.5,
    top: 68.8,
    pin: "d3cca3bb7bd9bd94.svg",
    address: "경기 수원시",
  },
  {
    name: "죽전점",
    english: "Jukjeon Store",
    code: "L66",
    region: "South Region",
    left: 65.5,
    top: 65.5,
    pin: "130b328935274c98.svg",
    address: "경기 용인시",
  },
  {
    name: "동탄점",
    english: "Dongtan Store",
    code: "L67",
    region: "South Region",
    left: 63.9,
    top: 79.1,
    pin: "15abf7c8a4c86667.svg",
    address: "경기 화성시",
  },
];

const members = [
  { name: "Employee SL", role: "Store Leader", department: "Store Management" },
  { name: "Employee DM-R", role: "Department Manager", department: "Running" },
  { name: "Employee SP-R", role: "Sport Leader", department: "Running" },
];

const navItems = [
  { label: "Store Network", icon: assets.mapIcon },
  { label: "Organization", icon: assets.orgIcon },
  { label: "People Directory", icon: assets.peopleIcon },
  { label: "Regions", icon: assets.regionsIcon },
];

function OrganizationChart({ compact }: { compact: boolean }) {
  if (compact) {
    return (
      <div className="grid gap-2 py-4 text-[12px]">
        {[
          "Store Leader · 스토어 리더",
          "Department Managers · Running / Hiking / Fitness",
          "Sport Leaders · Running / Hiking / Fitness",
        ].map((item, index) => (
          <div key={item} className="flex items-center gap-3 rounded border border-[#e3e7eb] p-3">
            <span className="grid size-7 place-items-center rounded-full bg-[#eef1fb] font-bold text-[#3643ba]">
              {index + 1}
            </span>
            <strong>{item}</strong>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="relative h-[272px] overflow-hidden">
      <img className="absolute inset-x-0 top-0 h-[258px] w-full" src={assets.connector} alt="" />
      <div className="absolute left-1/2 top-2 flex -translate-x-1/2 items-center gap-3 bg-white px-5 py-2">
        <img className="size-[35px]" src={assets.leader} alt="" />
        <div>
          <strong className="block text-[16px] leading-6">Store Leader</strong>
          <span className="kr text-[13px] text-[#4e5d6b]">스토어 리더</span>
        </div>
      </div>
      <div className="absolute inset-x-0 top-[104px] grid grid-cols-3 gap-3">
        {["Running", "Hiking", "Fitness"].map((sport) => (
          <div key={sport} className="text-center">
            <div className="mx-auto flex max-w-[190px] items-center gap-2 bg-white px-2 py-2 text-left">
              <img className="size-[30px]" src={assets.manager} alt="" />
              <div>
                <strong className="block text-[12px] leading-[18px]">Department Manager</strong>
                <span className="text-[12px] text-[#4e5d6b]">{sport}</span>
              </div>
            </div>
            <div className="mx-auto mt-8 flex max-w-[170px] items-center gap-2 bg-white px-2 py-2 text-left">
              <img className="size-[25px]" src={assets.sport} alt="" />
              <div>
                <strong className="block text-[14px] leading-[22px]">Sport Leader</strong>
                <span className="text-[11px] text-[#4e5d6b]">{sport}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function App() {
  const [activeNav, setActiveNav] = useState("Store Network");
  const [activeTab, setActiveTab] = useState("Team & Organization");
  const [region, setRegion] = useState("All Stores");
  const [selectedStore, setSelectedStore] = useState(stores[6]);
  const [query, setQuery] = useState("");
  const [compactChart, setCompactChart] = useState(false);
  const [zoom, setZoom] = useState(1);

  const visibleStores = useMemo(
    () => stores.filter((store) => region === "All Stores" || store.region === region),
    [region],
  );
  const searchResults = useMemo(() => {
    const value = query.trim().toLowerCase();
    if (!value) return [];
    return stores
      .filter((store) =>
        `${store.name} ${store.english} ${store.code}`.toLowerCase().includes(value),
      )
      .slice(0, 5);
  }, [query]);

  const selectStore = (store: Store) => {
    setSelectedStore(store);
    setQuery("");
    setActiveNav("Store Network");
  };

  const handleNav = (label: string) => {
    setActiveNav(label);
    if (label === "Organization") {
      setActiveTab("Team & Organization");
      document.getElementById("detail-panel")?.scrollIntoView({ behavior: "smooth" });
    } else if (label === "People Directory") {
      document.getElementById("team-members")?.scrollIntoView({ behavior: "smooth" });
    } else if (label === "Regions") {
      document.getElementById("map-panel")?.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="min-h-dvh bg-[#f7f8f9] text-[#142129]">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[240px] overflow-hidden bg-[#3643ba] text-white xl:block">
        <img className="absolute bottom-0 left-0 w-full" src={assets.orbit} alt="" />
        <img className="relative ml-7 mt-7 h-7 w-[185px]" src={assets.logo} alt="Decathlon" />
        <nav className="relative mt-[66px]" aria-label="Primary navigation">
          {navItems.map((item) => (
            <button
              key={item.label}
              onClick={() => handleNav(item.label)}
              className={`relative flex h-[74px] w-full items-center gap-5 px-7 text-left text-[16px] transition-colors hover:bg-white/10 ${activeNav === item.label ? "bg-[#3a4ec2] font-bold before:absolute before:inset-y-2 before:left-0 before:w-1 before:bg-white" : ""}`}
            >
              <img className="size-[27px]" src={item.icon} alt="" />
              {item.label}
            </button>
          ))}
        </nav>
        <div className="absolute bottom-8 left-8 text-[20px] font-bold leading-7">
          Move
          <br />
          People
          <br />
          Through
          <br />
          the Wonders
          <br />
          of Sport
        </div>
      </aside>

      <main className="relative overflow-hidden xl:ml-[240px]">
        <img
          className="pointer-events-none absolute -right-24 -top-72 h-[448px] w-[980px] max-w-none"
          src={assets.topOrbit}
          alt=""
        />
        <header className="relative px-5 pb-5 pt-6 md:px-8 xl:px-10">
          <div className="mb-1 text-[14px] font-bold leading-[22px] text-[#3643ba]">
            DECATHLON KOREA
          </div>
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
            <div>
              <h1 className="text-[30px] font-bold leading-[38px] md:text-[36px] md:leading-[44px]">
                Store Network &amp; Team Directory
              </h1>
              <p className="mt-1 text-[16px] leading-6 text-[#4e5d6b]">
                Explore our store network and team structure across Korea.
              </p>
            </div>
            <div className="flex items-center gap-6">
              <div className="relative w-full min-w-0 sm:w-[341px]">
                <img
                  className="pointer-events-none absolute left-[18px] top-3 size-6"
                  src={assets.searchIcon}
                  alt=""
                />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  className="h-12 w-full rounded bg-white pl-[55px] pr-4 text-[14px] shadow-sm outline-none placeholder:text-[#4e5d6b] focus:ring-2 focus:ring-[#3643ba]"
                  placeholder="Search store, name or role..."
                  aria-label="Search store, name or role"
                />
                {searchResults.length > 0 && (
                  <div className="absolute inset-x-0 top-[52px] z-50 overflow-hidden rounded bg-white shadow-xl">
                    {searchResults.map((store) => (
                      <button
                        key={store.name}
                        onClick={() => selectStore(store)}
                        className="flex w-full items-center justify-between border-b border-[#eff1f3] px-4 py-3 text-left hover:bg-[#f5f7ff]"
                      >
                        <span>
                          <strong className="kr block text-[13px]">{store.name}</strong>
                          <span className="text-[12px] text-[#4e5d6b]">{store.english}</span>
                        </span>
                        <span className="text-[12px] font-bold text-[#3643ba]">{store.code}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <button
                className="relative hidden size-12 shrink-0 sm:block"
                aria-label="Open account menu"
              >
                <img className="absolute inset-0 size-12" src={assets.account} alt="" />
                <img className="absolute left-3 top-3 size-6" src={assets.user} alt="" />
              </button>
            </div>
          </div>

          <div className="mt-6 flex max-w-[624px] border-b border-[#d9dde1]">
            {[
              ["Stores", "19"],
              ["Team Members", "200+"],
              ["Regions", "2"],
            ].map(([label, value], index) => (
              <div
                key={label}
                className={`min-w-0 flex-1 py-3 ${index ? "border-l border-[#d9dde1] pl-6" : ""}`}
              >
                <div className="text-[16px] font-bold leading-6">{label}</div>
                <div className="text-[28px] font-bold leading-[34px]">{value}</div>
              </div>
            ))}
          </div>
        </header>

        <div className="relative grid gap-4 px-4 pb-6 md:px-8 xl:grid-cols-[minmax(430px,624px)_minmax(570px,752px)] xl:px-4">
          <section id="map-panel" className="min-w-0 bg-white p-5">
            <div className="relative mx-auto aspect-[566/556] w-full max-w-[566px] overflow-hidden">
              <div
                className="absolute inset-0 origin-center transition-transform duration-200"
                style={{ transform: `scale(${zoom})` }}
              >
                <img
                  className="absolute inset-0 h-full w-full"
                  src={assets.map}
                  alt="Map of Decathlon stores around Seoul and Gyeonggi"
                />
                {regionShapes.map((shape) => (
                  <img
                    key={shape.src}
                    className={`pointer-events-none absolute ${shape.className}`}
                    src={`${A}/${shape.src}`}
                    alt=""
                  />
                ))}
                {visibleStores.map((store) => (
                  <button
                    key={store.name}
                    onClick={() => selectStore(store)}
                    className="group absolute z-10 -translate-x-1/2"
                    style={{ left: `${store.left}%`, top: `${store.top}%` }}
                    aria-label={`Select ${store.name}`}
                  >
                    <span
                      className={`kr block -translate-y-1 whitespace-nowrap text-[10.5px] font-bold leading-3 ${selectedStore.name === store.name ? "text-[#3643ba]" : "text-[#111537]"}`}
                    >
                      {store.name}
                    </span>
                    <img
                      className={`mx-auto h-[32px] transition-transform group-hover:-translate-y-1 ${selectedStore.name === store.name ? "-translate-y-1 drop-shadow-md" : ""}`}
                      src={`${A}/${store.pin}`}
                      alt=""
                    />
                  </button>
                ))}
              </div>
              <div className="absolute bottom-2 right-2 flex w-[38px] flex-col overflow-hidden rounded border border-[#dde3f4] bg-white shadow-sm">
                <button
                  onClick={() => setZoom((value) => Math.min(1.35, value + 0.1))}
                  className="h-9 text-[24px] font-bold hover:bg-[#f2f4fb]"
                  aria-label="Zoom in"
                >
                  +
                </button>
                <button
                  onClick={() => setZoom((value) => Math.max(0.9, value - 0.1))}
                  className="h-9 border-t border-[#dde3f4] text-[24px] font-bold hover:bg-[#f2f4fb]"
                  aria-label="Zoom out"
                >
                  −
                </button>
              </div>
            </div>
            <div className="mt-2 flex gap-8 border-b border-[#d9dde1]">
              {["All Stores", "North Region", "South Region"].map((item) => (
                <button
                  key={item}
                  onClick={() => setRegion(item)}
                  className={`border-b-[3px] px-1 pb-2 text-[14px] leading-[22px] ${region === item ? "border-[#3643ba] font-bold text-[#3643ba]" : "border-transparent"}`}
                >
                  {item}
                </button>
              ))}
            </div>
            <p className="mt-3 text-[10px] leading-[14px] text-[#4e5d6b]">
              SAMPLE MOCKUP — numbers and employee profiles are illustrative
            </p>
          </section>

          <section id="detail-panel" className="min-w-0 bg-white">
            <div className="grid min-h-[131px] grid-cols-[44%_56%]">
              <div className="bg-[#3643ba] px-7 py-4 text-white">
                <div className="text-[16px] font-bold leading-6">{selectedStore.code}</div>
                <h2 className="kr text-[28px] font-bold leading-10 md:text-[32px]">
                  {selectedStore.name}
                </h2>
                <div className="text-[16px] leading-6">{selectedStore.english}</div>
              </div>
              <img
                className="h-[131px] w-full object-cover"
                src={assets.hero}
                alt="Interior of Decathlon Cheongnyangni store"
              />
            </div>

            <div className="grid min-h-[65px] grid-cols-1 gap-3 px-6 py-3 text-[13px] sm:grid-cols-3 sm:divide-x sm:divide-[#d9dde1]">
              <div>
                <strong className="kr block leading-5">{selectedStore.address}</strong>
                <span className="kr leading-5 text-[#4e5d6b]">
                  {selectedStore.name === "청량리점" ? "롯데몰 청량리 2F" : "매장 상세 위치"}
                </span>
              </div>
              <div className="sm:pl-6">
                <strong className="kr block leading-5">약 150평</strong>
                <span className="text-[11px] leading-4 text-[#4e5d6b]">(≈ 496 m²)</span>
              </div>
              <div className="sm:pl-6">
                <strong className="kr block leading-5">주요 스포츠</strong>
                <span className="text-[11px] leading-4 text-[#4e5d6b]">
                  Running · Hiking · Fitness
                </span>
              </div>
            </div>

            <div className="flex border-b border-[#d9dde1]" role="tablist">
              {["Team & Organization", "Store Info", "Key Contacts"].map((tab) => (
                <button
                  key={tab}
                  role="tab"
                  aria-selected={activeTab === tab}
                  onClick={() => setActiveTab(tab)}
                  className={`flex-1 border-b-[3px] px-2 py-3 text-[14px] md:text-[16px] ${activeTab === tab ? "border-[#3643ba] font-bold text-[#3643ba]" : "border-transparent text-[#4e5d6b]"}`}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className="px-5 pt-2">
              {activeTab === "Team & Organization" && (
                <>
                  <div className="flex items-center justify-between">
                    <h3 className="text-[20px] font-bold leading-7">Store Organization</h3>
                    <button
                      onClick={() => setCompactChart((value) => !value)}
                      className="rounded border border-[#dfe5f6] px-3 py-2 text-[12px] font-bold leading-[18px] text-[#3643ba] hover:bg-[#f5f7ff]"
                    >
                      {compactChart ? "View as Chart" : "View as List"}
                    </button>
                  </div>
                  <OrganizationChart compact={compactChart} />
                </>
              )}
              {activeTab === "Store Info" && (
                <div className="min-h-[318px] py-6">
                  <h3 className="text-[20px] font-bold">About {selectedStore.english}</h3>
                  <p className="mt-3 max-w-xl text-[14px] leading-[22px] text-[#4e5d6b]">
                    Visit our store for expert advice, sports equipment, and services for Running,
                    Hiking, and Fitness. Store information is provided as a sample for this
                    directory.
                  </p>
                  <button className="mt-6 rounded bg-[#3643ba] px-5 py-3 text-[14px] font-bold text-white hover:bg-[#2d3798]">
                    Get directions
                  </button>
                </div>
              )}
              {activeTab === "Key Contacts" && (
                <div className="grid min-h-[318px] gap-3 py-6 sm:grid-cols-2">
                  {members.slice(0, 2).map((member) => (
                    <div
                      key={member.name}
                      className="flex h-fit items-center gap-3 rounded border border-[#e2e5e8] p-4"
                    >
                      <img className="size-10" src={assets.avatar} alt="" />
                      <div>
                        <strong className="block text-[14px]">{member.name}</strong>
                        <span className="text-[12px] text-[#4e5d6b]">{member.role}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div id="team-members" className="mx-5 border-t border-[#d9dde1] pb-3 pt-2">
              <div className="flex items-end justify-between">
                <h3 className="text-[20px] font-bold leading-7">
                  Team Members{" "}
                  <span className="ml-2 text-[12px] font-normal text-[#4e5d6b]">
                    (Full-time only)
                  </span>
                </h3>
                <span className="text-[12px]">Sample</span>
              </div>
              <div className="mt-2 grid grid-cols-[1.2fr_1fr_1.2fr_24px] bg-[#eff1f3] px-3 py-2 text-[10px] font-bold sm:text-[12px]">
                <span>Name</span>
                <span>Role</span>
                <span>Department / Sport</span>
                <span />
              </div>
              {members.map((member) => (
                <div
                  key={member.name}
                  className="grid grid-cols-[1.2fr_1fr_1.2fr_24px] items-center px-3 py-1.5 text-[10px] hover:bg-[#f8f9fd] sm:text-[12px]"
                >
                  <span className="flex items-center gap-2 font-bold">
                    <img className="size-[25px]" src={assets.avatar} alt="" />
                    {member.name}
                  </span>
                  <span>{member.role}</span>
                  <span>{member.department}</span>
                  <a
                    href={`mailto:${member.name.toLowerCase().replaceAll(" ", ".")}@example.com`}
                    className="font-bold text-[#3643ba]"
                    aria-label={`Email ${member.name}`}
                  >
                    ✉
                  </a>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

export default App;
