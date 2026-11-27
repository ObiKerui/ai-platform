import * as Cesium from "cesium";
import { useEffect } from "react";

import { useCesium } from "@/features/map/hooks/useCesium";

import {
  getParticleSpeedScale,
  getWindDisplacement,
} from "../lib/wind-particles";

import type {
  GeographicBounds,
  GeographicPosition,
  WindField,
  WindVector,
} from "../lib/wind-types";

interface WindArrowsProps {
  windField: WindField;
  arrowCount?: number;
  arrowSpeed?: number;
  onReady: () => void;
}

interface WindArrow {
  position: GeographicPosition;
  polyline: Cesium.Polyline;
}

const EARTH_RADIUS = 6_371_000;
const ARROW_LENGTH = 24_000;
const ARROW_HEAD_LENGTH = 7_000;
const ARROW_HEAD_WIDTH = 4_000;
const MIN_WIND_SPEED = 0.1;
const LINE_ALTITUDE = 500;

function randomPosition(bounds: GeographicBounds): GeographicPosition {
  return {
    longitude: bounds.west + Math.random() * (bounds.east - bounds.west),
    latitude: bounds.south + Math.random() * (bounds.north - bounds.south),
  };
}

function getArrowPositions(
  position: GeographicPosition,
  wind: WindVector,
): Cesium.Cartesian3[] {
  const speed = Math.hypot(wind.u, wind.v);
  const east = speed > 0 ? wind.u / speed : 0;
  const north = speed > 0 ? wind.v / speed : 1;
  const leftEast = -north;
  const leftNorth = east;

  const tipEast = east * (ARROW_LENGTH / 2);
  const tipNorth = north * (ARROW_LENGTH / 2);
  const wingBaseEast = tipEast - east * ARROW_HEAD_LENGTH;
  const wingBaseNorth = tipNorth - north * ARROW_HEAD_LENGTH;

  const metresPerDegreeLatitude = (Math.PI / 180) * EARTH_RADIUS;
  const metresPerDegreeLongitude =
    metresPerDegreeLatitude *
    Math.max(
      Math.abs(Math.cos(Cesium.Math.toRadians(position.latitude))),
      0.05,
    );

  function toCartesian(eastMetres: number, northMetres: number) {
    return Cesium.Cartesian3.fromDegrees(
      position.longitude + eastMetres / metresPerDegreeLongitude,
      position.latitude + northMetres / metresPerDegreeLatitude,
      LINE_ALTITUDE,
    );
  }

  return [
    toCartesian(-east * (ARROW_LENGTH / 2), -north * (ARROW_LENGTH / 2)),
    toCartesian(tipEast, tipNorth),
    toCartesian(
      wingBaseEast + leftEast * ARROW_HEAD_WIDTH,
      wingBaseNorth + leftNorth * ARROW_HEAD_WIDTH,
    ),
    toCartesian(tipEast, tipNorth),
    toCartesian(
      wingBaseEast - leftEast * ARROW_HEAD_WIDTH,
      wingBaseNorth - leftNorth * ARROW_HEAD_WIDTH,
    ),
  ];
}

export function WindArrows({
  windField,
  arrowCount = 300,
  arrowSpeed = 1_000,
  onReady,
}: WindArrowsProps) {
  const { viewer } = useCesium();

  useEffect(() => {
    if (!viewer || viewer.isDestroyed()) return;

    const bounds = windField.bounds;
    let spawnBounds: GeographicBounds = { ...bounds };
    let arrowSpeedScale = 1;

    function updateSpawnBounds() {
      const rectangle = viewer.camera.computeViewRectangle(
        viewer.scene.globe.ellipsoid,
      );

      if (!rectangle) return;

      const visibleBounds: GeographicBounds = {
        west: Cesium.Math.toDegrees(rectangle.west),
        south: Cesium.Math.toDegrees(rectangle.south),
        east: Cesium.Math.toDegrees(rectangle.east),
        north: Cesium.Math.toDegrees(rectangle.north),
      };

      const intersection: GeographicBounds = {
        west: Math.max(bounds.west, visibleBounds.west),
        south: Math.max(bounds.south, visibleBounds.south),
        east: Math.min(bounds.east, visibleBounds.east),
        north: Math.min(bounds.north, visibleBounds.north),
      };

      if (
        intersection.west >= intersection.east ||
        intersection.south >= intersection.north
      ) {
        return;
      }

      spawnBounds = intersection;
    }

    function updateArrowSpeedScale() {
      arrowSpeedScale = getParticleSpeedScale(
        viewer.camera.positionCartographic.height,
      );
      viewer.scene.requestRender();
    }

    updateSpawnBounds();

    const collection = new Cesium.PolylineCollection();
    const arrows: WindArrow[] = [];

    function respawn(arrow: WindArrow) {
      arrow.position = randomPosition(spawnBounds);

      const wind = windField.sample(arrow.position);
      arrow.polyline.positions = getArrowPositions(arrow.position, wind);
      arrow.polyline.show = wind.speed >= MIN_WIND_SPEED;
    }

    for (let i = 0; i < arrowCount; i++) {
      const position = randomPosition(spawnBounds);
      const wind = windField.sample(position);

      const polyline = collection.add({
        positions: getArrowPositions(position, wind),
        width: 1.5,
        show: wind.speed >= MIN_WIND_SPEED,
        material: Cesium.Material.fromType(Cesium.Material.ColorType, {
          color: Cesium.Color.WHITE.withAlpha(0.8),
        }),
      });

      arrows.push({ position, polyline });
    }

    updateArrowSpeedScale();

    let previousCameraHeight = viewer.camera.positionCartographic.height;

    const removeCameraChangedListener = viewer.camera.moveEnd.addEventListener(
      () => {
        const currentCameraHeight = viewer.camera.positionCartographic.height;
        const zoomChanged =
          Math.abs(currentCameraHeight - previousCameraHeight) > 1;
        previousCameraHeight = currentCameraHeight;

        updateSpawnBounds();
        updateArrowSpeedScale();

        if (zoomChanged) {
          for (const arrow of arrows) {
            respawn(arrow);
          }
        }
      },
    );

    viewer.scene.primitives.add(collection);
    viewer.scene.requestRender();
    onReady();

    let animationFrameId = 0;
    let previousTimestamp: number | undefined;

    function animate(timestamp: number) {
      if (viewer.isDestroyed()) return;

      if (previousTimestamp === undefined) {
        previousTimestamp = timestamp;
        animationFrameId = requestAnimationFrame(animate);
        return;
      }

      const deltaTime = Math.min((timestamp - previousTimestamp) / 1000, 0.05);
      previousTimestamp = timestamp;

      for (const arrow of arrows) {
        if (
          arrow.position.longitude < bounds.west ||
          arrow.position.longitude > bounds.east ||
          arrow.position.latitude < bounds.south ||
          arrow.position.latitude > bounds.north
        ) {
          respawn(arrow);
          continue;
        }

        const wind = windField.sample(arrow.position);
        const displacement = getWindDisplacement(
          arrow.position,
          wind,
          arrowSpeed * arrowSpeedScale,
          deltaTime,
        );

        arrow.position.longitude += displacement.longitudeDegrees;
        arrow.position.latitude += displacement.latitudeDegrees;

        arrow.polyline.positions = getArrowPositions(arrow.position, wind);
        arrow.polyline.show = wind.speed >= MIN_WIND_SPEED;
      }

      viewer.scene.requestRender();
      animationFrameId = requestAnimationFrame(animate);
    }

    animationFrameId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animationFrameId);
      removeCameraChangedListener();

      if (viewer.isDestroyed()) return;

      viewer.scene.primitives.remove(collection);
      viewer.scene.requestRender();
    };
  }, [arrowCount, arrowSpeed, onReady, viewer, windField]);

  return null;
}
