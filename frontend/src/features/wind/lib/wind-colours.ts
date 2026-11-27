interface ColourStop {
  speed: number;
  colour: [number, number, number];
}

const COLOUR_STOPS: ColourStop[] = [
  { speed: 0, colour: [25, 75, 180] },
  { speed: 2, colour: [30, 145, 220] },
  { speed: 5, colour: [40, 205, 190] },
  { speed: 8, colour: [65, 205, 100] },
  { speed: 12, colour: [190, 220, 55] },
  { speed: 16, colour: [250, 210, 45] },
  { speed: 20, colour: [245, 135, 35] },
  { speed: 25, colour: [225, 65, 45] },
  { speed: 30, colour: [175, 35, 90] },
];

export interface WindColour {
  r: number;
  g: number;
  b: number;
}

export function getWindColour(speed: number): WindColour {
  const value = Math.max(0, speed);

  for (let i = 0; i < COLOUR_STOPS.length - 1; i++) {
    const current = COLOUR_STOPS[i];
    const next = COLOUR_STOPS[i + 1];

    if (value <= next.speed) {
      const t = (value - current.speed) / (next.speed - current.speed);

      return {
        r: Math.round(
          current.colour[0] + (next.colour[0] - current.colour[0]) * t,
        ),
        g: Math.round(
          current.colour[1] + (next.colour[1] - current.colour[1]) * t,
        ),
        b: Math.round(
          current.colour[2] + (next.colour[2] - current.colour[2]) * t,
        ),
      };
    }
  }

  const last = COLOUR_STOPS[COLOUR_STOPS.length - 1];

  return {
    r: last.colour[0],
    g: last.colour[1],
    b: last.colour[2],
  };
}

export function getWindColourCss(speed: number): string {
  const { r, g, b } = getWindColour(speed);

  return `rgb(${r}, ${g}, ${b})`;
}
