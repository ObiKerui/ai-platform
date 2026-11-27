import type { ColumnDef } from "@tanstack/react-table";

import type { DataViewFeatures } from "@/lib/data-view/dataViewFeatures";

import type { Region } from "./types";

export const columns: ColumnDef<DataViewFeatures, Region>[] = [
  {
    accessorKey: "name",
    header: "Name",
  },
  {
    accessorKey: "description",
    header: "Description",
  },
  {
    accessorKey: "enabled",
    header: "Enabled",
  },
];
