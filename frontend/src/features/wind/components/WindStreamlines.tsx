import { useEffect, useState } from "react";
import * as Cesium from "cesium";

import { useCesium } from "@/features/map/hooks/useCesium";

import type {
  GeographicPosition,
  WindField,
  WindVector,
} from "../lib/wind-types";

interface WindStreamlinesProps {
  windField: WindField;
  spacing?: number;
  onReady: () => void;
}

const EARTH_RADIUS = 6_371_000;

const STEP_DISTANCE = 20_000;
const MAX_LINE_LENGTH = 800_000;
const MIN_WIND_SPEED = 0.5;

const LINE_WIDTH = 1.3;
const LINE_OPACITY = 0.5;
const LINE_ALTITUDE = 500;

function advancePosition(
  position: GeographicPosition,
  wind: WindVector,
  distance: number,
): GeographicPosition {
  if (wind.speed < MIN_WIND_SPEED) return position;

  const latitudeRadians = Cesium.Math.toRadians(position.latitude);
  const metresPerDegree = (EARTH_RADIUS * Math.PI) / 180;

  const seconds = distance / wind.speed;

  const latitudeChange = (wind.v * seconds) / metresPerDegree;

  const longitudeChange =
    (wind.u * seconds) /
    (metresPerDegree * Math.max(Math.abs(Math.cos(latitudeRadians)), 0.05));

  return {
    longitude: position.longitude + longitudeChange,
    latitude: position.latitude + latitudeChange,
  };
}

function traceDirection(
  windField: WindField,
  start: GeographicPosition,
  direction: 1 | -1,
): GeographicPosition[] {
  const positions = [start];
  let current = start;

  const steps = Math.ceil(MAX_LINE_LENGTH / STEP_DISTANCE);

  for (let i = 0; i < steps; i++) {
    const wind = windField.sample(current);

    if (wind.speed < MIN_WIND_SPEED) break;

    const signedDistance = STEP_DISTANCE * direction;

    const midpoint = advancePosition(current, wind, signedDistance / 2);

    const midpointWind = windField.sample(midpoint);

    const next = advancePosition(current, midpointWind, signedDistance);

    if (
      next.latitude < windField.bounds.south ||
      next.latitude > windField.bounds.north
    ) {
      break;
    }

    // Stop at the longitude boundaries rather than wrapping across
    // the globe and creating a long line across the map.
    if (
      next.longitude < windField.bounds.west ||
      next.longitude > windField.bounds.east
    ) {
      break;
    }

    positions.push(next);
    current = next;
  }

  return positions;
}

function createStreamline(
  windField: WindField,
  seed: GeographicPosition,
): GeographicPosition[] {
  const backward = traceDirection(windField, seed, -1);
  const forward = traceDirection(windField, seed, 1);

  return [...backward.slice(1).reverse(), ...forward];
}

function generateStreamlines(
  windField: WindField,
  spacing: number,
): GeographicPosition[][] {
  const { west, east, south, north } = windField.bounds;

  const streamlines: GeographicPosition[][] = [];

  for (
    let latitude = south + spacing / 2;
    latitude < north;
    latitude += spacing
  ) {
    const longitudeSpacing =
      spacing / Math.max(Math.cos(Cesium.Math.toRadians(latitude)), 0.2);

    for (
      let longitude = west + longitudeSpacing / 2;
      longitude < east;
      longitude += longitudeSpacing
    ) {
      const seed = { longitude, latitude };

      const line = createStreamline(windField, seed);

      if (line.length >= 5) {
        streamlines.push(line);
      }
    }
  }

  return streamlines;
}

export function WindStreamlines({
  windField,
  spacing = 5,
  onReady,
}: WindStreamlinesProps) {
  const { viewer } = useCesium();
  const [streamlines, setStreamlines] = useState<GeographicPosition[][] | null>(
    null,
  );

  useEffect(() => {
    let secondFrameId = 0;

    const firstFrameId = requestAnimationFrame(() => {
      secondFrameId = requestAnimationFrame(() => {
        setStreamlines(generateStreamlines(windField, spacing));
      });
    });

    return () => {
      cancelAnimationFrame(firstFrameId);
      cancelAnimationFrame(secondFrameId);
    };
  }, [windField, spacing]);

  useEffect(() => {
    if (!streamlines) return;

    if (!viewer || viewer.isDestroyed()) return;

    const collection = new Cesium.PolylineCollection();

    for (const line of streamlines) {
      const positions = line.map((position) =>
        Cesium.Cartesian3.fromDegrees(
          position.longitude,
          position.latitude,
          LINE_ALTITUDE,
        ),
      );

      collection.add({
        positions,
        width: LINE_WIDTH,
        material: Cesium.Material.fromType(Cesium.Material.ColorType, {
          color: Cesium.Color.WHITE.withAlpha(LINE_OPACITY),
        }),
      });
    }

    viewer.scene.primitives.add(collection);
    viewer.scene.requestRender();
    onReady();

    return () => {
      if (viewer.isDestroyed()) return;

      viewer.scene.primitives.remove(collection);
      viewer.scene.requestRender();
    };
  }, [onReady, streamlines, viewer]);

  return null;
}
