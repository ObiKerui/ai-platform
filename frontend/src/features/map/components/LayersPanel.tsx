import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";
import { IconButton } from "@/components/ui/IconButton";
import { Switch } from "@/components/ui/switch";
import {
  DropletsIcon,
  FuelIcon,
  Loader2,
  PhoneIcon,
  UtilityPoleIcon,
  Wind,
} from "lucide-react";
import { useMapSettingsStore } from "../stores/useMapSettings";

export function LayersPanel() {
  const {
    infrastructure,
    setInfrastructure,
    infrastructureState,
    baseMap,
    setBaseMap,
    windEnabled,
    setWindEnabled,
    windState,
  } = useMapSettingsStore((state) => state);
  return (
    <div className="bg-background/80 pointer-events-auto rounded-lg border p-4 shadow-lg backdrop-blur-sm">
      <div className="space-y-4">
        <FieldSet className="rounded-lg border p-4">
          <FieldLegend>Layers</FieldLegend>

          <FieldDescription>
            Configure the map layers and overlays.
          </FieldDescription>

          <FieldGroup>
            <div className="flex gap-2">
              <IconButton
                tooltip="Smooth"
                variant={baseMap === "smooth" ? "default" : "secondary"}
                onClick={() => setBaseMap("smooth")}
              >
                Smooth
              </IconButton>

              <IconButton
                tooltip="Stadia"
                variant={baseMap === "stadia" ? "default" : "secondary"}
                onClick={() => setBaseMap("stadia")}
              >
                Stadia
              </IconButton>
            </div>
          </FieldGroup>
        </FieldSet>

        <FieldSet className="rounded-lg border p-4">
          <FieldLegend>Infrastructure</FieldLegend>

          <FieldDescription className="flex flex-col">
            <span>Show infrastructure data on the map.</span>
          </FieldDescription>
          <div className="flex gap-2 pt-2">
            {/* Power Lines */}
            <IconButton
              tooltip="power lines"
              variant={infrastructure === "power" ? "default" : "secondary"}
              onClick={() =>
                infrastructure === "power"
                  ? setInfrastructure(null)
                  : setInfrastructure("power")
              }
            >
              {infrastructureState === "loading" &&
              infrastructure === "power" ? (
                <Loader2 className="animate-spin" />
              ) : (
                <UtilityPoleIcon />
              )}
            </IconButton>

            {/* Petroleum */}
            <IconButton
              tooltip="petroleum"
              variant={infrastructure === "petroleum" ? "default" : "secondary"}
              onClick={() =>
                infrastructure === "petroleum"
                  ? setInfrastructure(null)
                  : setInfrastructure("petroleum")
              }
            >
              {infrastructureState === "loading" &&
              infrastructure === "petroleum" ? (
                <Loader2 className="animate-spin" />
              ) : (
                <FuelIcon />
              )}
            </IconButton>

            {/* Water */}
            <IconButton
              tooltip="water"
              variant={infrastructure === "water" ? "default" : "secondary"}
              onClick={() =>
                infrastructure === "water"
                  ? setInfrastructure(null)
                  : setInfrastructure("water")
              }
            >
              {infrastructureState === "loading" &&
              infrastructure === "water" ? (
                <Loader2 className="animate-spin" />
              ) : (
                <DropletsIcon />
              )}
            </IconButton>

            {/* Telecoms */}
            <IconButton
              tooltip="telecoms"
              variant={infrastructure === "telecoms" ? "default" : "secondary"}
              onClick={() =>
                infrastructure === "telecoms"
                  ? setInfrastructure(null)
                  : setInfrastructure("telecoms")
              }
            >
              {infrastructureState === "loading" &&
              infrastructure === "telecoms" ? (
                <Loader2 className="animate-spin" />
              ) : (
                <PhoneIcon />
              )}
            </IconButton>
          </div>

          <FieldGroup>{/* infrastructure fields */}</FieldGroup>
        </FieldSet>

        <FieldSet className="rounded-lg border p-4">
          <FieldLegend>Overlays</FieldLegend>

          <Field
            orientation="horizontal"
            className="items-center justify-between"
          >
            <FieldLabel htmlFor="wind-layer" className="items-center">
              <Wind className="size-4" />
              <span>Wind</span>
              {windState === "loading" && (
                <span
                  aria-live="polite"
                  className="text-muted-foreground flex items-center gap-1 text-xs"
                  role="status"
                >
                  <Loader2 aria-hidden="true" className="size-3 animate-spin" />
                  Loading...
                </span>
              )}
            </FieldLabel>
            <Switch
              id="wind-layer"
              checked={windEnabled}
              onCheckedChange={setWindEnabled}
            />
          </Field>
        </FieldSet>
      </div>
    </div>
  );
}
