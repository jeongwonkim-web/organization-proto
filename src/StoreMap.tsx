import { lazy, Suspense } from "react";
import type { Store } from "./data";
import type { MapFilter } from "./Network";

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
  const size = props.locator ? "team-map" : "";
  return (
    <Suspense fallback={<div className={"map-viewport " + size} aria-busy="true" />}>
      <MapSurface {...props} />
    </Suspense>
  );
}
