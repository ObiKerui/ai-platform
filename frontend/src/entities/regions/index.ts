import { queries } from "./queries";

import type { Region, ListFilters } from "./types";

import { useByUserId, usePaginated } from "./queries";

import { UIProvider, useUIStore } from "./stores";

export function useRegions(filters?: ListFilters) {
  return queries.useList(filters);
}

export function useRegion(id: string | null) {
  return queries.useOne(id);
}

export function useRegionMutations() {
  return {
    create: queries.useCreate(),
    update: queries.useUpdate(),
    remove: queries.useDelete(),
  };
}

export {
  useByUserId as useRegionByUserId,
  usePaginated as useRegionPaginated,
};

export {
  UIProvider as RegionUIProvider,
  useUIStore as useRegionUIStore,
};

export { columns as regionColumns } from "./columns";

export type { Region };