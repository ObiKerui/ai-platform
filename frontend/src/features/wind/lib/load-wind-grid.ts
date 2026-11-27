import type { WindGrid } from "../lib/wind-types";

interface WindGridHeader {
  schemaVersion: number;
  width: number;
  height: number;
  west: number;
  north: number;
  longitudeStep: number;
  latitudeStep: number;
  units: string;
  layout: string;
}

export async function loadWindGrid(
  url = "/wind/wind-grid.bin",
): Promise<WindGrid> {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(
      `Failed to load wind grid: ${response.status} ${response.statusText}`,
    );
  }

  const buffer = await response.arrayBuffer();

  if (buffer.byteLength < 4) {
    throw new Error("Invalid wind grid file: missing header length");
  }

  const view = new DataView(buffer);

  const headerLength = view.getUint32(0, true);
  const headerStart = 4;
  const dataStart = headerStart + headerLength;

  if (dataStart > buffer.byteLength) {
    throw new Error("Invalid wind grid file: header exceeds file size");
  }

  const headerText = new TextDecoder().decode(
    buffer.slice(headerStart, dataStart),
  );

  const header = JSON.parse(headerText) as WindGridHeader;

  if (header.schemaVersion !== 1) {
    throw new Error(
      `Unsupported wind grid schema version: ${header.schemaVersion}`,
    );
  }

  if (header.units !== "m/s") {
    throw new Error(`Unsupported wind grid units: ${header.units}`);
  }

  if (header.layout !== "north-to-south, west-to-east") {
    throw new Error(`Unsupported wind grid layout: ${header.layout}`);
  }

  const count = header.width * header.height;
  const componentBytes = count * Float32Array.BYTES_PER_ELEMENT;
  const expectedLength = dataStart + componentBytes * 2;

  if (buffer.byteLength !== expectedLength) {
    throw new Error(
      `Invalid wind grid size. Expected ${expectedLength} bytes, received ${buffer.byteLength}`,
    );
  }

  const uStart = dataStart;
  const vStart = uStart + componentBytes;

  // Slice into separate buffers to guarantee aligned Float32Array offsets.
  const u = new Float32Array(buffer.slice(uStart, uStart + componentBytes));

  const v = new Float32Array(buffer.slice(vStart, vStart + componentBytes));

  return {
    width: header.width,
    height: header.height,
    west: header.west,
    north: header.north,
    longitudeStep: header.longitudeStep,
    latitudeStep: header.latitudeStep,
    u,
    v,
  };
}
