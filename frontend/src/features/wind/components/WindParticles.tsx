import * as Cesium from "cesium";
import { useEffect, useState } from "react";

import { useCesium } from "@/features/map/hooks/useCesium";

import {
  createParticleState,
  getParticleAlpha,
  getParticleSpeedScale,
  getTrailPixelSize,
  getWindDisplacement,
  TRAIL_LENGTH,
  TRAIL_OPACITY,
  TRAIL_SAMPLE_INTERVAL,
  type ParticleState,
} from "../lib/wind-particles";

import type {
  GeographicBounds,
  GeographicPosition,
  WindField,
} from "../lib/wind-types";

interface WindParticlesProps {
  windField: WindField;
  particleCount?: number;
  particleSpeed?: number;
  onReady: () => void;
}

interface Particle extends ParticleState {
  point: Cesium.PointPrimitive;
  trailPoints: Cesium.PointPrimitive[];
}

export function WindParticles({
  windField,
  particleCount = 1500,
  particleSpeed = 1000,
  onReady,
}: WindParticlesProps) {
  const { viewer } = useCesium();
  const [canInitialize, setCanInitialize] = useState(false);

  useEffect(() => {
    if (!viewer) return;

    let secondFrameId = 0;
    const firstFrameId = requestAnimationFrame(() => {
      secondFrameId = requestAnimationFrame(() => setCanInitialize(true));
    });

    return () => {
      cancelAnimationFrame(firstFrameId);
      cancelAnimationFrame(secondFrameId);
    };
  }, [viewer]);

  useEffect(() => {
    if (!canInitialize) return;

    if (!viewer || viewer.isDestroyed()) return;

    const collection = new Cesium.PointPrimitiveCollection();
    const particles: Particle[] = [];

    const bounds = windField.bounds;

    let spawnBounds: GeographicBounds = { ...bounds };

    /**
     * Update the spawning area to match the visible camera area,
     * constrained by the available wind field.
     */
    function updateSpawnBounds() {
      const rectangle = viewer?.camera.computeViewRectangle(
        viewer?.scene.globe.ellipsoid,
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

    let particleSizeScale = 1;
    let particleSpeedScale = 1;

    function updateParticleSizeScale() {
      const height = viewer.camera.positionCartographic.height;
      // particleSizeScale = getParticleSizeScale(height);
      particleSizeScale = 1;
      particleSpeedScale = getParticleSpeedScale(height);

      for (const particle of particles) {
        particle.point.pixelSize = particle.size * particleSizeScale;

        particle.trailPoints.forEach((point, index) => {
          point.pixelSize = getTrailPixelSize(index, particleSizeScale);
        });
      }

      viewer?.scene.requestRender();
    }

    updateSpawnBounds();
    let previousCameraHeight = viewer.camera.positionCartographic.height;

    const removeCameraChangedListener = viewer.camera.moveEnd.addEventListener(
      () => {
        const currentCameraHeight = viewer.camera.positionCartographic.height;
        const zoomChanged =
          Math.abs(currentCameraHeight - previousCameraHeight) > 1;
        previousCameraHeight = currentCameraHeight;

        updateSpawnBounds();
        updateParticleSizeScale();

        if (zoomChanged) {
          for (const particle of particles) {
            respawn(particle);
          }
        }
      },
    );

    function randomPosition(): GeographicPosition {
      return {
        longitude:
          spawnBounds.west +
          Math.random() * (spawnBounds.east - spawnBounds.west),

        latitude:
          spawnBounds.south +
          Math.random() * (spawnBounds.north - spawnBounds.south),
      };
    }

    function respawn(particle: Particle) {
      const position = randomPosition();

      Object.assign(particle, createParticleState(position));

      particle.point.position = Cesium.Cartesian3.fromDegrees(
        position.longitude,
        position.latitude,
      );

      particle.point.color = Cesium.Color.WHITE;

      for (const trailPoint of particle.trailPoints) {
        trailPoint.show = false;
      }
    }

    for (let i = 0; i < particleCount; i++) {
      const position = randomPosition();
      const state = createParticleState(position);

      const point = collection.add({
        position: Cesium.Cartesian3.fromDegrees(
          position.longitude,
          position.latitude,
        ),
        pixelSize: state.size,
        color: Cesium.Color.WHITE,
        outlineWidth: 0,
        disableDepthTestDistance: Number.POSITIVE_INFINITY,
      });

      const trailPoints: Cesium.PointPrimitive[] = [];

      for (let j = 0; j < TRAIL_LENGTH; j++) {
        trailPoints.push(
          collection.add({
            position: Cesium.Cartesian3.fromDegrees(
              position.longitude,
              position.latitude,
            ),
            pixelSize: getTrailPixelSize(j),
            color: Cesium.Color.WHITE.withAlpha(0),
            outlineWidth: 0,
            disableDepthTestDistance: Number.POSITIVE_INFINITY,
            show: false,
          }),
        );
      }

      particles.push({ point, trailPoints, ...state });
    }

    viewer.scene.primitives.add(collection);
    updateParticleSizeScale();
    onReady();

    let animationFrameId = 0;
    let previousTimestamp: number | undefined;

    function animate(timestamp: number) {
      if (viewer?.isDestroyed()) return;

      if (previousTimestamp === undefined) {
        previousTimestamp = timestamp;
        animationFrameId = requestAnimationFrame(animate);
        return;
      }

      const deltaTime = Math.min((timestamp - previousTimestamp) / 1000, 0.05);

      previousTimestamp = timestamp;

      for (const particle of particles) {
        particle.age += deltaTime;

        if (
          particle.age >= particle.lifetime ||
          particle.longitude < bounds.west ||
          particle.longitude > bounds.east ||
          particle.latitude < bounds.south ||
          particle.latitude > bounds.north
        ) {
          respawn(particle);
          continue;
        }

        const wind = windField.sample({
          longitude: particle.longitude,
          latitude: particle.latitude,
        });

        const displacement = getWindDisplacement(
          particle,
          wind,
          particleSpeed * particleSpeedScale,
          deltaTime,
        );

        particle.longitude += displacement.longitudeDegrees;
        particle.latitude += displacement.latitudeDegrees;

        particle.point.position = Cesium.Cartesian3.fromDegrees(
          particle.longitude,
          particle.latitude,
        );

        // Record previous positions at a fixed interval.
        particle.trailTimer += deltaTime;

        if (particle.trailTimer >= TRAIL_SAMPLE_INTERVAL) {
          particle.trailTimer -= TRAIL_SAMPLE_INTERVAL;

          particle.trailHistory.unshift({
            longitude: particle.longitude,
            latitude: particle.latitude,
          });

          if (particle.trailHistory.length > TRAIL_LENGTH) {
            particle.trailHistory.pop();
          }
        }

        // Position and fade the trail points.
        for (let i = 0; i < TRAIL_LENGTH; i++) {
          const trailPoint = particle.trailPoints[i];
          const historyPosition = particle.trailHistory[i];

          if (!historyPosition) {
            trailPoint.show = false;
            continue;
          }

          trailPoint.show = true;

          trailPoint.position = Cesium.Cartesian3.fromDegrees(
            historyPosition.longitude,
            historyPosition.latitude,
          );

          const fade = 1 - (i + 1) / (TRAIL_LENGTH + 1);

          trailPoint.color = Cesium.Color.WHITE.withAlpha(TRAIL_OPACITY * fade);
        }

        // Fade the particle head in and out over its lifetime.
        const alpha = getParticleAlpha(
          particle.age,
          particle.lifetime,
          particle.brightness,
        );

        particle.point.pixelSize = particle.size * particleSizeScale;

        particle.point.color = Cesium.Color.WHITE.withAlpha(alpha);
      }

      viewer?.scene.requestRender();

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
  }, [
    canInitialize,
    viewer,
    onReady,
    windField,
    particleCount,
    particleSpeed,
  ]);

  return null;
}
