import { lazy, Suspense } from "react";
import type { Store } from "./data";
import type { MapFilter } from "./Network";
import { useDirectory } from "./ui";

const MapSurface = lazy(() => import("./MapSurface"));

export type MapProps = {
  selected: Store;
  select: (s: Store) => void;
  locations?: Store[];
  filter?: MapFilter;
  locator?: boolean;
  list?: () => void;
};

export function StoreMap(props: MapProps) {
  const { t } = useDirectory();
  const size = props.locator ? "team-map" : "";
  return (
    <Suspense
      fallback={
        <div className={"map-viewport map-loading " + size} aria-busy="true" role="status">
          {t("Loading map…", "지도 불러오는 중…")}
        </div>
      }
    >
      <MapSurface {...props} />
    </Suspense>
  );
}
