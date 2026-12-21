const paths = {
  search: "M16 16l5 5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0",
  store:
    "M4 10v10h16V10M4 4h16l2 5a2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-5 0z",
  person: "M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2",
  people:
    "M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M2 21v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2M17 4a4 4 0 0 1 0 7m1 3a5 5 0 0 1 4 5v2",
  org: "M9 3h6v5H9zM2 16h5v5H2zm7.5 0h5v5h-5zm7.5 0h5v5h-5zM12 8v8m-7.5 0v-4h15v4",
  pin: "M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 0 1 16 0M14.5 10a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0",
  history: "M3 5v5h5M3 10a9 9 0 1 1 1 7M12 7v5l3 2",
  arrow: "M3 12h18m-7-7 7 7-7 7",
  // Vitamin chevron, Page 3 standalone link example (3:6596).
  next: {
    fill: "M8.03034 15.5327L6.96968 14.4719L11.4393 10.0015L6.96968 5.53117L8.03034 4.47035L13.5607 10.0015L8.03034 15.5327Z",
  },
  back: "m15 5-7 7 7 7",
  home: "M2 11 12 3l10 8M5 9v12h5v-7h4v7h5V9",
  mail: "M2 5h20v14H2zM2 6l10 7 10-7",
  phone: "M6 3h2l2 5-3 2a14 14 0 0 0 7 7l2-3 5 2v3c0 1-1 2-3 2C10 20 4 14 3 6c0-2 1-3 3-3Z",
  size: "M2 5h20M2 19h20M5 5v14m14-14v14M9 9v6m6-6v6",
  bag: "M4 8h16l1 13H3zM8 9V6a4 4 0 0 1 8 0v3",
  center: "M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0M2 12h4m12 0h4M12 2v4m0 12v4",
  list: "M9 6h12M9 12h12M9 18h12M3 6h1m-1 6h1m-1 6h1",
  layers: "m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5",
  map: "m2 6 6-3 8 3 6-3v15l-6 3-8-3-6 3zM8 3v15m8-12v15",
  filter:
    "M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0m6 10a2 2 0 1 1-4 0 2 2 0 1 1 4 0",
  document: "M5 2h9l5 5v15H5zM14 2v6h5M9 12h6m-6 5h6",
  // Vitamin add, Page 3 primary icon button example (3:6571).
  plus: {
    fill: "M9.25016 9.25156V3.33398H10.7502V9.25156H16.6668V10.7518H10.7502V16.6694H9.25016V10.7518H3.3335V9.25156H9.25016Z",
  },
  minus: "M5 12h14",
  // Vitamin close, Page 2 design principles dialog example.
  close: {
    fill: "M9.99999 8.94072L14.2197 4.7204L15.2803 5.78122L11.0607 10.0015L15.2803 14.2219L14.2197 15.2827L9.99999 11.0624L5.78033 15.2827L4.71967 14.2219L8.93933 10.0015L4.71967 5.78122L5.78033 4.7204L9.99999 8.94072Z",
  },
};
export type IconName = keyof typeof paths;

export function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  const path = paths[name];
  if (typeof path !== "string") {
    return (
      <svg width={size} height={size} viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
        <path d={path.fill} fillRule="evenodd" />
      </svg>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.85"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={path} />
    </svg>
  );
}
