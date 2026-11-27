import { DataGridView } from "@/lib/data-view/DataGridView";

import {
  regionColumns,
  useRegionPaginated,
  type Region,
} from "@/entities/regions";
import { RegionCard } from "./RegionCard";
import { Button } from "@/components/ui/button";
import { SearchIcon } from "lucide-react";
import { getRegionDestination } from "../lib/getRegionDestination";
import { useFlyTo } from "@/features/map/hooks/useFlyTo";

type tProps = {
  region: Region;
};

function Actions({ region }: tProps) {
  const flyToLocation = useFlyTo();

  const destination = getRegionDestination(region);
  const onClick = () => {
    if (!destination) return;

    console.log("Go to region:", region.id, destination);

    flyToLocation(destination, { duration: 1.5, maximumHeight: 1000 });
  };

  return (
    <div className="absolute top-0 right-0 z-10 flex gap-2 p-2">
      <Button className="hover:cursor-pointer" onClick={onClick}>
        <SearchIcon />
      </Button>
    </div>
  );
}

export function Selection() {
  const { data: regions = { items: [] }, isLoading } = useRegionPaginated({
    skip: 0,
    limit: 10,
  });

  return (
    <DataGridView
      searchable={false}
      data={regions.items}
      columns={regionColumns}
      loading={isLoading}
      columnsPerRow={1}
      getRowId={(region) => region.id}
      renderItem={(region) => (
        <RegionCard region={region} actions={<Actions region={region} />} />
      )}
    />
  );
}
