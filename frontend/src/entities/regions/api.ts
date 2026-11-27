import { apiClient } from "@/lib/apiClient";
import { createRestResource } from "@/lib/createRestResource";
import type { Region } from "./types";

export const api = {
  ...createRestResource<Region>("regions"),

  listByUserId: (userId: string) =>
    apiClient
      .get<Region[]>(`/users/${userId}/regions`)
      .then((r) => r.data),
};
