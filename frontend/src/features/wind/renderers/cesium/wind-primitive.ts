import * as Cesium from "cesium";

import type { WindField } from "../../lib/wind-types";

import { createWindTexture, MAX_WIND_SPEED } from "./wind-texture";

const WIND_SHADER = `
uniform sampler2D u_windTexture;
uniform float u_maxWindSpeed;
uniform float u_opacity;

vec3 getWindColour(float speed) {
    // Calm: pale blue
    if (speed < 2.0) {
        return mix(
            vec3(0.84, 0.95, 1.00),
            vec3(0.48, 0.79, 0.96),
            smoothstep(0.0, 2.0, speed)
        );
    }

    // Light: blue
    if (speed < 4.0) {
        return mix(
            vec3(0.48, 0.79, 0.96),
            vec3(0.18, 0.48, 0.88),
            smoothstep(2.0, 4.0, speed)
        );
    }

    // Moderate: deeper blue to cyan
    if (speed < 7.0) {
        return mix(
            vec3(0.18, 0.48, 0.88),
            vec3(0.10, 0.78, 0.85),
            smoothstep(4.0, 7.0, speed)
        );
    }

    // Fresh: cyan to green
    if (speed < 10.0) {
        return mix(
            vec3(0.10, 0.78, 0.85),
            vec3(0.22, 0.78, 0.40),
            smoothstep(7.0, 10.0, speed)
        );
    }

    // Strong: green to yellow
    if (speed < 14.0) {
        return mix(
            vec3(0.22, 0.78, 0.40),
            vec3(0.88, 0.85, 0.20),
            smoothstep(10.0, 14.0, speed)
        );
    }

    // Very strong: yellow to orange
    if (speed < 18.0) {
        return mix(
            vec3(0.88, 0.85, 0.20),
            vec3(0.98, 0.58, 0.12),
            smoothstep(14.0, 18.0, speed)
        );
    }

    // Gale: orange to red
    if (speed < 23.0) {
        return mix(
            vec3(0.98, 0.58, 0.12),
            vec3(0.91, 0.24, 0.20),
            smoothstep(18.0, 23.0, speed)
        );
    }

    // Severe: red to magenta
    if (speed < 28.0) {
        return mix(
            vec3(0.91, 0.24, 0.20),
            vec3(0.68, 0.12, 0.48),
            smoothstep(23.0, 28.0, speed)
        );
    }

    // Extreme
    return mix(
        vec3(0.68, 0.12, 0.48),
        vec3(0.42, 0.08, 0.55),
        smoothstep(28.0, 32.0, speed)
    );
}

czm_material czm_getMaterial(czm_materialInput materialInput) {
    czm_material material = czm_getDefaultMaterial(materialInput);

    vec2 encodedWind = texture(
        u_windTexture,
        materialInput.st
    ).rg;

    vec2 velocity =
        (encodedWind * 2.0 - 1.0) * u_maxWindSpeed;

    float speed = length(velocity);

    material.diffuse = getWindColour(speed);
    material.alpha = u_opacity;

    return material;
}
`;

export interface WindPrimitiveOptions {
  windField: WindField;
  opacity?: number;
}

export function createWindPrimitive(
  options: WindPrimitiveOptions,
): Cesium.Primitive {
  const { windField } = options;
  const bounds = windField.bounds;

  const windTexture = createWindTexture(windField);

  const material = new Cesium.Material({
    fabric: {
      uniforms: {
        u_windTexture: windTexture,
        u_maxWindSpeed: MAX_WIND_SPEED,
        u_opacity: options.opacity ?? 0.8,
      },
      source: WIND_SHADER,
    },
    translucent: true,
  });

  const geometry = new Cesium.RectangleGeometry({
    rectangle: Cesium.Rectangle.fromDegrees(
      bounds.west,
      bounds.south,
      bounds.east,
      bounds.north,
    ),
    height: 50,
    granularity: Cesium.Math.RADIANS_PER_DEGREE / 4,
    vertexFormat: Cesium.VertexFormat.POSITION_NORMAL_AND_ST,
  });

  const geometryInstance = new Cesium.GeometryInstance({
    geometry,
  });

  const appearance = new Cesium.MaterialAppearance({
    material,
    materialSupport: Cesium.MaterialAppearance.MaterialSupport.TEXTURED,
    translucent: true,
    closed: false,
    faceForward: true,
    renderState: {
      depthTest: {
        enabled: true,
      },
      depthMask: false,
      blending: Cesium.BlendingState.ALPHA_BLEND,
    },
  });

  return new Cesium.Primitive({
    geometryInstances: geometryInstance,
    appearance,
    asynchronous: false,
  });
}
