import * as Cesium from "cesium";

import type { WindField } from "../../lib/wind-types";

// export const WIND_TEXTURE_SIZE = 1024;
export const WIND_TEXTURE_WIDTH = 1440;
export const WIND_TEXTURE_HEIGHT = 721;
export const MAX_WIND_SPEED = 32;

/**
 * Creates an RGBA canvas containing encoded wind velocity.
 *
 * R = eastward velocity
 * G = northward velocity
 */
export function createWindTexture(windField: WindField): HTMLCanvasElement {
  const canvas = document.createElement("canvas");

  //   canvas.width = WIND_TEXTURE_SIZE;
  //   canvas.height = WIND_TEXTURE_SIZE;
  canvas.width = WIND_TEXTURE_WIDTH;
  canvas.height = WIND_TEXTURE_HEIGHT;

  const context = canvas.getContext("2d");

  if (!context) {
    throw new Error("Unable to create wind texture canvas");
  }

  const imageData = context.createImageData(
    WIND_TEXTURE_WIDTH,
    WIND_TEXTURE_HEIGHT,
  );

  const { west, south, east, north } = windField.bounds;

  for (let y = 0; y < WIND_TEXTURE_HEIGHT; y++) {
    for (let x = 0; x < WIND_TEXTURE_WIDTH; x++) {
      const longitude = Cesium.Math.lerp(
        west,
        east,
        x / (WIND_TEXTURE_WIDTH - 1),
      );

      const latitude = Cesium.Math.lerp(
        north,
        south,
        y / (WIND_TEXTURE_HEIGHT - 1),
      );

      const wind = windField.sample({ longitude, latitude });

      const index = (y * WIND_TEXTURE_WIDTH + x) * 4;

      const encode = (value: number) =>
        Math.round(
          Cesium.Math.clamp((value / MAX_WIND_SPEED + 1) * 0.5, 0, 1) * 255,
        );

      imageData.data[index] = encode(wind.u);
      imageData.data[index + 1] = encode(wind.v);
      imageData.data[index + 2] = 0;
      imageData.data[index + 3] = 255;
    }
  }

  context.putImageData(imageData, 0, 0);

  return canvas;
}
