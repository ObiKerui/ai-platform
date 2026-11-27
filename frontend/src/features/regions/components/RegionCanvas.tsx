import { useRegionPaginated } from "@/entities/regions";
import { RegionLayer } from "./RegionLayer";

export function RegionCanvas() {
  const { data, isLoading } = useRegionPaginated({
    skip: 0,
    limit: 100,
  });

  if (isLoading) return null;

  const regions = data?.items ?? [];

  return (
    <div>
      {regions.map((region) => (
        <RegionLayer key={region.id} region={region} />
      ))}
    </div>
  );
}
