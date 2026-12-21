export type Store = {
  id: string;
  name: string;
  english: string;
  code?: string;
  searchAliases?: string[];
  region?: Region;
  mapAccent?: boolean;
  address: string;
  coordinates: [longitude: number, latitude: number];
  coordinateSource: string;
  image?: string;
  gallery?: { src: string; alt: string; source?: string }[];
  location: string;
  area?: string;
  opened?: string;
  popupEnded?: string;
  hours?: string;
  sports?: Sport[];
};

// Building-level WGS84 points for the 19 sites on the internal map.
// Store addresses: https://www.superookie.com/jobs/6a7c191b8b54ff5291583fa2
// Cheongnyangni: https://www.sportsworldi.com/newsView/20261023512895
// Gangnam winter pop-up: https://popply.co.kr/popup/6479
export const stores: Store[] = [
  {
    name: "운정점",
    english: "Decathlon Unjeong",
    id: "L51",
    code: "3438",
    region: "north",
    address: "경기 파주시 와석순환로515번길 70",
    location: "스타필드빌리지 운정",
    coordinates: [126.7647414, 37.7290593],
    coordinateSource: "https://findby.co.kr/details/10896-414804852201-st-686c098af99e2ce9c5493d50",
  },
  {
    name: "고양점",
    english: "Goyang starfield",
    id: "L52",
    code: "2114",
    region: "north",
    address: "경기 고양시 덕양구 고양대로 1955",
    location: "스타필드 고양",
    coordinates: [126.894778, 37.6469771],
    coordinateSource: "https://findby.co.kr/details/10595-412812192001-st-652b09a08c641f9e3889687b",
  },
  {
    name: "일산점",
    english: "ILSAN Starfield Market",
    id: "L53",
    code: "2118",
    region: "north",
    address: "경기 고양시 일산서구 킨텍스로 171",
    location: "스타필드마켓 일산",
    coordinates: [126.7441865, 37.6616152],
    coordinateSource: "https://findby.co.kr/details/10390-412873194032-st-652b1c3e8c641f9e3892e628",
  },
  {
    name: "김포공항점",
    english: "Decathlon Gimpo",
    searchAliases: ["Gimpo Airport"],
    id: "L54",
    code: "3356",
    region: "north",
    address: "서울 강서구 하늘길 77",
    location: "롯데몰 김포공항",
    coordinates: [126.801578, 37.562145],
    coordinateSource: "https://rlh.purpleo.kr/article/5554",
  },
  {
    name: "월계점",
    english: "Decathlon Wolgye",
    id: "L55",
    code: "3726",
    region: "north",
    address: "서울 노원구 마들로3길 15",
    location: "스타필드마켓 월계",
    coordinates: [127.0619797, 37.6265093],
    coordinateSource: "https://findby.co.kr/details/01906-113504130262-st-652b8b488c641f9e38ab3992",
  },
  {
    name: "동대문점",
    english: "City Dongdaemun",
    id: "L56",
    code: "3253",
    region: "north",
    address: "서울 중구 을지로 264",
    location: "던던 동대문",
    coordinates: [127.007344, 37.565534],
    coordinateSource: "https://pfh.purpleo.co.kr/view/175",
  },
  {
    name: "청량리점",
    english: "L65 Mall",
    searchAliases: ["Cheongnyangni"],
    id: "L65",
    code: "3559",
    region: "north",
    address: "서울 동대문구 왕산로 200",
    location: "롯데몰 벨리타운 청량리 2F",
    coordinates: [127.045137, 37.578857],
    coordinateSource: "https://lse.purpleo.kr/article/3008",
    opened: "2026.10.23",
    image: "/assets/cheongnyangni-official.jpg",
    gallery: [
      {
        src: "/assets/cheongnyangni-official.jpg",
        alt: "데카트론 롯데몰 벨리타운 청량리점",
        source: "https://www.decathlon.co.kr/s/our-stores",
      },
      {
        src: "/assets/cheongnyangni-reel-accessories.jpg",
        alt: "청량리점 매장 안쪽 액세서리 진열 통로",
        source: "https://www.instagram.com/decathlon_korea/reel/De4D-VQJQ6Q/",
      },
      {
        src: "/assets/cheongnyangni-reel-running.jpg",
        alt: "청량리점 러닝화와 러닝 의류 진열 구역",
        source: "https://www.instagram.com/decathlon_korea/reel/De4D-VQJQ6Q/",
      },
      {
        src: "/assets/cheongnyangni-reel-apparel-aisle.jpg",
        alt: "청량리점 의류 진열대 사이 넓은 통로",
        source: "https://www.instagram.com/decathlon_korea/reel/De4D-VQJQ6Q/",
      },
      {
        src: "/assets/cheongnyangni-reel-hiking.jpg",
        alt: "청량리점 하이킹 아우터 및 배낭 진열 구역 전경",
        source: "https://www.instagram.com/decathlon_korea/reel/De4D-VQJQ6Q/",
      },
      {
        src: "/assets/cheongnyangni-reel-central.jpg",
        alt: "청량리점 중앙 진열대와 계산대 방향 전경",
        source: "https://www.instagram.com/decathlon_korea/reel/De4D-VQJQ6Q/",
      },
    ],
    area: "약 150평 (≈ 496 m²)",
    sports: ["running", "hiking", "fitness"],
  },
  {
    name: "용산점",
    english: "I Park Yongsan",
    id: "L57",
    code: "3561",
    region: "north",
    address: "서울 용산구 한강대로23길 55",
    location: "아이파크몰 용산",
    coordinates: [126.9647415, 37.5297718],
    coordinateSource: "https://findby.co.kr/details/04377-111704106418-st-652c0a9ff27008be2c50d6e3",
  },
  {
    name: "구의점",
    english: "Eastpole Guui",
    id: "L58",
    code: "3513",
    region: "north",
    address: "서울 광진구 아차산로 402",
    location: "NC 이스트폴",
    coordinates: [127.0878481, 37.5365957],
    coordinateSource: "https://findby.co.kr/details/05050-112153000002-st-67578d6626a4000101dae4fb",
  },
  {
    name: "하남점",
    english: "Hanam Starfield",
    id: "L59",
    code: "2461",
    region: "north",
    address: "경기 하남시 미사대로 750",
    location: "스타필드 하남",
    coordinates: [127.223741, 37.545436],
    coordinateSource: "https://fclh.purpleo.co.kr/view/41629",
  },
  {
    name: "강남플래그십",
    english: "Gangnam Flagship",
    id: "L60",
    code: "3515",
    region: "south",
    address: "서울 강남구 강남대로 452",
    location: "강남 플래그십",
    coordinates: [127.0257154, 37.5028579],
    coordinateSource: "https://findby.co.kr/details/06123-116802102001-st-652b05bb8c641f9e388591c7",
    mapAccent: true,
  },
  {
    id: "gangnam-popup",
    opened: "2026.10.30",
    popupEnded: "2026.11.30",
    name: "강남팝업",
    english: "City Gangnam",
    searchAliases: ["Gangnam Pop-up"],
    code: "3256",
    region: "south",
    address: "서울 서초구 강남대로 455",
    location: "강남 윈터 팝업 1F",
    coordinates: [127.02454138, 37.50286154],
    coordinateSource: "https://commercial.platformdodam.com/stores/1819100",
    mapAccent: true,
  },
  {
    name: "코엑스점",
    english: "Decathlon Coex",
    id: "L61",
    code: "3277",
    region: "south",
    address: "서울 강남구 영동대로 513",
    location: "스타필드 코엑스몰",
    coordinates: [127.0591591, 37.5118239],
    coordinateSource: "https://findby.co.kr/details/06164-116802122002-st-652b047f8c641f9e38837f44",
  },
  {
    name: "잠실점",
    english: "Decathlon Jamsil",
    id: "L62",
    code: "2115",
    region: "south",
    address: "서울 송파구 올림픽로 240",
    location: "롯데마트 제타플렉스 잠실",
    coordinates: [127.0976163, 37.5123289],
    coordinateSource: "https://jusoga.com/b/1171010100100400001000435",
  },
  {
    name: "성남점",
    english: "Decathlon Seongnam",
    id: "L63",
    code: "2117",
    region: "south",
    address: "경기 성남시 수정구 수정로 201",
    location: "이마트 성남",
    coordinates: [127.141411, 37.4442863],
    coordinateSource: "https://findby.co.kr/details/13281-411313178018-st-652bf0544e0223ae1805587a",
  },
  {
    name: "수원점",
    english: "Suwon Starfield",
    id: "L64",
    code: "3355",
    region: "south",
    address: "경기 수원시 장안구 수성로 175",
    location: "스타필드 수원",
    coordinates: [126.9915605, 37.2873924],
    coordinateSource: "https://findby.co.kr/details/16318-411113175034-st-656cabeee3c30a91c1dc80e6",
  },
  {
    id: "timevillas",
    name: "타임빌라스점",
    english: "Decathlon Suwon TimeVillas",
    code: "3354",
    region: "south",
    address: "경기 수원시 권선구 세화로 134",
    location: "타임빌라스 수원 3F",
    coordinates: [126.9972806, 37.2642905],
    coordinateSource: "https://findby.co.kr/details/16621-411133175032-st-652bf21c4e0223ae1809809a",
  },
  {
    name: "죽전점",
    english: "City Jukjeon",
    id: "L66",
    code: "3255",
    region: "south",
    address: "경기 용인시 수지구 포은대로 552",
    location: "스타필드마켓 죽전",
    coordinates: [127.1098259, 37.3253071],
    coordinateSource: "https://findby.co.kr/details/16896-414652012014-st-652c0fc0f27008be2c604dcf",
  },
  {
    name: "동탄점",
    english: "Decathlon Dongtan",
    id: "L67",
    code: "3280",
    region: "south",
    address: "경기 화성시 동탄구 동탄중앙로 376",
    location: "스타필드마켓 동탄",
    coordinates: [127.07971955, 37.21437323],
    coordinateSource: "https://commercial.platformdodam.com/stores/202762",
  },
];

// Prototype fixtures only. Existing IDs retain their original values even if a display code changes.
export const regions = {
  north: ["North Region", "북부 지역"],
  south: ["South Region", "남부 지역"],
};
export type Region = keyof typeof regions;
export const sports = {
  running: ["Running", "러닝"],
  hiking: ["Hiking", "하이킹"],
  fitness: ["Fitness", "피트니스"],
};
type Sport = keyof typeof sports;
export const positions = {
  country: ["Country Leader", "한국 대표"],
  hq: ["HQ Leader", "본사 리더"],
  retail: ["Retail Leader", "리테일 리더"],
  region: ["Region Leader", "지역 리더"],
  store: ["Store Leader", "스토어 리더"],
  manager: ["Department Manager", "부서 매니저"],
  sport: ["Sport Leader", "스포츠 리더"],
};
export const departments = {
  management: ["Store Management", "매장 운영"],
  running: ["Running", "러닝"],
  hiking: ["Hiking", "하이킹"],
  fitness: ["Fitness", "피트니스"],
  hq: ["HQ", "본사"],
  retail: ["Retail", "리테일"],
  country: ["Country", "한국 총괄"],
};
export type Employee = {
  id: string;
  name: string;
  english?: string;
  position: keyof typeof positions;
  department: keyof typeof departments;
  store?: string;
  region?: Region;
  sports: Sport[];
  responsibilities?: string[][];
  keyContact?: boolean;
  photo?: string;
  email?: string;
  chatUrl?: string;
  workPhone?: { number: string; approved: boolean };
  partTime?: boolean;
};
const staff: Employee[] = [
  { id: "country", name: "Demo KR", position: "country", department: "country", sports: [] },
  { id: "hq", name: "Demo HQ", position: "hq", department: "hq", sports: [] },
  { id: "retail", name: "Demo Retail", position: "retail", department: "retail", sports: [] },
  {
    id: "north",
    name: "Demo North",
    position: "region",
    region: "north",
    department: "retail",
    sports: [],
  },
  {
    id: "south",
    name: "Demo South",
    position: "region",
    region: "south",
    department: "retail",
    sports: [],
  },
  {
    id: "sl",
    name: "이동진",
    english: "Dongjin Lee",
    store: "L65",
    position: "store",
    department: "management",
    sports: [],
    email: "dongjin.lee@decathlon.com",
  },
  {
    id: "sp-r",
    name: "김정원",
    english: "Jeongwon Kim",
    store: "L65",
    position: "sport",
    department: "running",
    sports: ["running"],
    email: "jeongwon.kim@decathlon.com",
    keyContact: true,
  },
  {
    id: "sp-h",
    name: "정윤호",
    english: "Yoonho Jeong",
    store: "L65",
    position: "sport",
    department: "hiking",
    sports: ["hiking"],
    email: "yoonho.jeong@decathlon.com",
    keyContact: true,
  },
  {
    id: "south-sl",
    name: "Demo SL-S",
    store: "L67",
    position: "store",
    department: "management",
    sports: [],
  },
  {
    id: "south-sp",
    name: "Demo SP-S",
    store: "L67",
    position: "sport",
    department: "fitness",
    sports: ["fitness"],
  },
];
export const reports: Record<string, string> = {
  hq: "country",
  retail: "country",
  north: "retail",
  south: "retail",
  sl: "north",
  "south-sl": "south",
  "south-sp": "south-sl",
};
export const people = staff.filter((p) => !p.partTime);
export const person = (id: string) => people.find((p) => p.id === id);
export const storeLabel = (s: Store) => [s.code, s.english].filter(Boolean).join(" · ");
export const storeOf = (p: Employee) => stores.find((s) => s.id === p.store);
export const regionOf = (p: Employee) => storeOf(p)?.region ?? p.region;
export const atStore = (s: Store) => people.filter((p) => p.store === s.id);
export const leader = (s: Store) => atStore(s).find((p) => p.position === "store");
export const regionIds = Object.keys(regions) as Region[];
export function matches(query: string, ...fields: (string | undefined)[]) {
  const haystack = fields.join(" ").toLowerCase();
  const compact = fields.map((field) => field?.toLowerCase().replace(/[\s-]/g, ""));
  return query
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .every((word) => haystack.includes(word) || compact.some((field) => field?.includes(word)));
}
export function matchPerson(p: Employee, q: string) {
  const s = storeOf(p),
    r = regionOf(p);
  return matches(
    q,
    p.name,
    p.english,
    p.email,
    ...positions[p.position],
    s?.name,
    s?.english,
    s?.code,
    ...(s?.searchAliases ?? []),
    ...departments[p.department],
    ...p.sports.flatMap((id) => sports[id]),
    ...(r ? regions[r] : []),
  );
}
export function matchStore(s: Store, q: string) {
  return matches(
    q,
    s.name,
    s.english,
    s.code,
    ...(s.searchAliases ?? []),
    s.address,
    s.location,
    s.address.startsWith("서울") ? "Seoul" : undefined,
    s.address.startsWith("경기") ? "Gyeonggi" : undefined,
    ...(s.region ? regions[s.region] : []),
    ...(s.sports?.flatMap((id) => sports[id]) ?? []),
  );
}
