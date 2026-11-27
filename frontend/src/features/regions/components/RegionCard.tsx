import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import type { Region } from "@/entities/regions";

interface RegionCardProps {
  region: Region;
  actions?: React.ReactNode;
}

export function RegionCard({ region, actions }: RegionCardProps) {
  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>{region.name}</CardTitle>
      </CardHeader>

      <CardContent>
        <p className="text-muted-foreground text-sm">{region.description}</p>

        {actions && (
          <div className="mt-4 flex justify-end gap-2">{actions}</div>
        )}
      </CardContent>
    </Card>
  );
}
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

// import type { Region } from "@/entities/regions";

// interface RegionCardProps {
//   region: Region;
// }

// export function RegionCard({ region }: RegionCardProps) {
//   return (
//     <Card className="w-full">
//       <CardHeader>
//         <CardTitle>{region.name}</CardTitle>
//       </CardHeader>

//       <CardContent>
//         <p className="text-muted-foreground text-sm">{region.description}</p>

//         <div className="mt-4 flex justify-end"></div>
//       </CardContent>
//     </Card>
//   );
// }
