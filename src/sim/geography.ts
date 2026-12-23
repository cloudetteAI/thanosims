import type { BorderPoint, GlobalZoneId, RegionPresetId } from "../types";

export type LonLat = { lon: number; lat: number };
export type GlobeView = {
  cx: number;
  cy: number;
  r: number;
  rotLon: number;
  rotLat: number;
};

export type Landmass = {
  zone: GlobalZoneId;
  ring: LonLat[];
};

const DEG = Math.PI / 180;

function ring(points: Array<[number, number]>): LonLat[] {
  return points.map(([lon, lat]) => ({ lon, lat }));
}

export const LANDMASSES: Landmass[] = [
  {
    zone: "north-america",
    ring: ring([
      [-166, 65], [-153, 70], [-140, 70], [-128, 71], [-110, 73], [-95, 72], [-82, 73],
      [-70, 68], [-64, 60], [-56, 52], [-66, 45], [-70, 42], [-74, 40], [-76, 35],
      [-81, 25], [-90, 29], [-97, 26], [-105, 22], [-110, 23], [-117, 32], [-124, 40],
      [-125, 49], [-130, 55], [-140, 60], [-153, 58], [-165, 64],
    ]),
  },
  {
    zone: "south-america",
    ring: ring([
      [-79, 8], [-70, 12], [-62, 10], [-52, 4], [-48, -1], [-35, -6], [-35, -10],
      [-39, -16], [-40, -22], [-48, -28], [-53, -34], [-58, -38], [-65, -45],
      [-68, -55], [-74, -52], [-73, -42], [-71, -30], [-70, -18], [-76, -14],
      [-79, -6], [-80, 1],
    ]),
  },
  {
    zone: "europe",
    ring: ring([
      [-9, 37], [-9, 43], [-8, 48], [-5, 50], [-5, 58], [-2, 58], [5, 62],
      [10, 64], [12, 66], [16, 69], [25, 71], [28, 70], [30, 60], [28, 54],
      [24, 50], [28, 41], [22, 40], [16, 41], [12, 42], [8, 44], [3, 43],
      [0, 39], [-5, 36],
    ]),
  },
  {
    zone: "africa",
    ring: ring([
      [-16, 15], [-17, 21], [-13, 28], [-6, 35], [3, 36], [10, 37], [20, 32],
      [25, 32], [32, 31], [39, 15], [43, 12], [51, 12], [43, -12], [40, -15],
      [35, -24], [32, -29], [26, -34], [18, -34], [14, -22], [12, -16],
      [12, -6], [9, 4], [5, 4], [-8, 5], [-16, 12],
    ]),
  },
  {
    zone: "asia-pacific",
    ring: ring([
      [32, 45], [40, 56], [50, 70], [70, 73], [100, 76], [140, 73], [170, 66],
      [160, 60], [145, 45], [140, 35], [130, 42], [128, 35], [122, 30],
      [120, 22], [109, 14], [105, 10], [98, 8], [92, 21], [88, 21], [80, 13],
      [77, 8], [72, 21], [68, 24], [60, 25], [56, 26], [48, 30], [44, 38],
      [36, 36],
    ]),
  },
  {
    zone: "asia-pacific",
    ring: ring([
      [114, -22], [114, -34], [124, -33], [130, -32], [136, -35], [140, -38],
      [146, -39], [150, -37], [153, -28], [153, -25], [146, -19], [142, -11],
      [136, -12], [128, -14], [122, -18],
    ]),
  },
  {
    zone: "asia-pacific",
    ring: ring([
      [130, 31], [132, 33], [135, 34], [138, 35], [140, 36], [141, 39],
      [141, 42], [140, 45], [143, 44], [145, 43], [142, 41], [141, 38],
      [140, 35], [136, 34], [133, 33],
    ]),
  },
  {
    zone: "polar-maritime",
    ring: ring([
      [-52, 60], [-44, 60], [-30, 68], [-22, 70], [-20, 76], [-30, 82],
      [-50, 83], [-68, 78], [-70, 72], [-60, 66],
    ]),
  },
  {
    zone: "polar-maritime",
    ring: ring([
      [-58, -63], [-40, -70], [-20, -72], [0, -70], [20, -70], [40, -68],
      [60, -67], [80, -66], [100, -66], [120, -66], [140, -67], [160, -70],
      [170, -72], [180, -78], [-180, -78], [-140, -74], [-100, -73], [-70, -68],
    ]),
  },
];

export const ZONE_ANCHORS: Record<GlobalZoneId, LonLat> = {
  "north-america": { lon: -100, lat: 42 },
  "south-america": { lon: -58, lat: -14 },
  europe: { lon: 12, lat: 50 },
  africa: { lon: 20, lat: 4 },
  "asia-pacific": { lon: 105, lat: 32 },
  "polar-maritime": { lon: 0, lat: 78 },
};

export const ZONE_HUBS: Array<{ zone: GlobalZoneId; lon: number; lat: number; label: string }> = [
  { zone: "north-america", lon: -74, lat: 41, label: "NYC" },
  { zone: "north-america", lon: -118, lat: 34, label: "LAX" },
  { zone: "south-america", lon: -47, lat: -23, label: "SAO" },
  { zone: "europe", lon: 2, lat: 49, label: "PAR" },
  { zone: "europe", lon: 13, lat: 52, label: "BER" },
  { zone: "africa", lon: 31, lat: 30, label: "CAI" },
  { zone: "africa", lon: 28, lat: -26, label: "JNB" },
  { zone: "asia-pacific", lon: 139, lat: 36, label: "TYO" },
  { zone: "asia-pacific", lon: 77, lat: 28, label: "DEL" },
  { zone: "asia-pacific", lon: 151, lat: -34, label: "SYD" },
  { zone: "polar-maritime", lon: -20, lat: 72, label: "ARC" },
];

export function zoneAt(lon: number, lat: number): GlobalZoneId {
  const wrapped = ((((lon + 180) % 360) + 360) % 360) - 180;
  if (lat >= 66 || lat <= -60) return "polar-maritime";
  if (wrapped >= -170 && wrapped < -30 && lat >= 12) return "north-america";
  if (wrapped >= -92 && wrapped < -30 && lat < 12) return "south-america";
  if (wrapped >= -25 && wrapped < 40 && lat >= 35) return "europe";
  if (wrapped >= -20 && wrapped < 52 && lat < 35 && lat > -36) return "africa";
  if (wrapped >= 40 || wrapped < -170) return "asia-pacific";
  return "polar-maritime";
}

export function projectGlobe(
  lon: number,
  lat: number,
  view: GlobeView,
): { x: number; y: number; visible: boolean } {
  const lambda = (lon - view.rotLon) * DEG;
  const phi = lat * DEG;
  const phi0 = view.rotLat * DEG;
  const cosc =
    Math.sin(phi0) * Math.sin(phi) + Math.cos(phi0) * Math.cos(phi) * Math.cos(lambda);
  const x = Math.cos(phi) * Math.sin(lambda);
  const y =
    Math.cos(phi0) * Math.sin(phi) - Math.sin(phi0) * Math.cos(phi) * Math.cos(lambda);
  return {
    x: view.cx + x * view.r,
    y: view.cy - y * view.r,
    visible: cosc >= 0,
  };
}

export function unprojectGlobe(
  x: number,
  y: number,
  view: GlobeView,
): LonLat | null {
  const nx = (x - view.cx) / view.r;
  const ny = (view.cy - y) / view.r;
  const rr = nx * nx + ny * ny;
  if (rr > 1) return null;
  const nz = Math.sqrt(Math.max(0, 1 - rr));
  const phi0 = view.rotLat * DEG;
  const y1 = ny * Math.cos(phi0) + nz * Math.sin(phi0);
  const z1 = -ny * Math.sin(phi0) + nz * Math.cos(phi0);
  const lat = Math.asin(Math.max(-1, Math.min(1, y1))) / DEG;
  const lon = view.rotLon + Math.atan2(nx, z1) / DEG;
  return { lon, lat };
}

export function pointInPolygon(x: number, y: number, polygon: BorderPoint[]): boolean {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i, i += 1) {
    const pi = polygon[i];
    const pj = polygon[j];
    const intersect =
      pi.y > y !== pj.y > y &&
      x < ((pj.x - pi.x) * (y - pi.y)) / (pj.y - pi.y + Number.EPSILON) + pi.x;
    if (intersect) inside = !inside;
  }
  return inside;
}

export function polygonCentroid(polygon: BorderPoint[]): BorderPoint {
  if (polygon.length === 0) return { x: 0.5, y: 0.5 };
  let x = 0;
  let y = 0;
  for (const point of polygon) {
    x += point.x;
    y += point.y;
  }
  return { x: x / polygon.length, y: y / polygon.length };
}

function poly(points: Array<[number, number]>): BorderPoint[] {
  return points.map(([x, y]) => ({ x, y }));
}

export const REGION_OUTLINES: Record<Exclude<RegionPresetId, "custom-drawn">, BorderPoint[]> = {
  "united-states": poly([
    [0.1, 0.34], [0.14, 0.28], [0.22, 0.26], [0.3, 0.3], [0.38, 0.27], [0.48, 0.29],
    [0.58, 0.27], [0.68, 0.3], [0.78, 0.28], [0.86, 0.34], [0.9, 0.42], [0.88, 0.5],
    [0.84, 0.58], [0.8, 0.64], [0.74, 0.62], [0.7, 0.68], [0.62, 0.66], [0.54, 0.7],
    [0.46, 0.66], [0.38, 0.7], [0.3, 0.64], [0.24, 0.58], [0.18, 0.52], [0.12, 0.44],
  ]),
  "european-union": poly([
    [0.3, 0.26], [0.38, 0.2], [0.48, 0.18], [0.58, 0.22], [0.66, 0.2], [0.74, 0.28],
    [0.78, 0.38], [0.74, 0.48], [0.7, 0.56], [0.64, 0.64], [0.54, 0.7], [0.44, 0.68],
    [0.36, 0.6], [0.3, 0.5], [0.26, 0.4], [0.26, 0.32],
  ]),
  japan: poly([
    [0.46, 0.18], [0.54, 0.2], [0.58, 0.28], [0.56, 0.36], [0.6, 0.44], [0.58, 0.52],
    [0.54, 0.6], [0.5, 0.7], [0.44, 0.74], [0.4, 0.66], [0.42, 0.56], [0.4, 0.46],
    [0.42, 0.36], [0.44, 0.26],
  ]),
  "nordic-bloc": poly([
    [0.36, 0.16], [0.46, 0.14], [0.54, 0.2], [0.58, 0.3], [0.56, 0.4], [0.6, 0.5],
    [0.54, 0.6], [0.5, 0.7], [0.42, 0.74], [0.36, 0.66], [0.34, 0.54], [0.32, 0.42],
    [0.3, 0.3], [0.32, 0.22],
  ]),
  singapore: poly([
    [0.4, 0.42], [0.48, 0.36], [0.58, 0.38], [0.64, 0.46], [0.6, 0.54], [0.52, 0.58],
    [0.42, 0.54], [0.38, 0.48],
  ]),
  brazil: poly([
    [0.34, 0.22], [0.46, 0.18], [0.58, 0.22], [0.66, 0.3], [0.7, 0.42], [0.66, 0.54],
    [0.6, 0.66], [0.5, 0.76], [0.4, 0.72], [0.32, 0.6], [0.28, 0.46], [0.3, 0.32],
  ]),
  "island-nation": poly([
    [0.38, 0.28], [0.5, 0.22], [0.62, 0.28], [0.7, 0.4], [0.68, 0.54], [0.6, 0.66],
    [0.48, 0.72], [0.36, 0.66], [0.3, 0.52], [0.32, 0.38],
  ]),
  "custom-corridor": poly([
    [0.16, 0.42], [0.28, 0.34], [0.42, 0.32], [0.56, 0.34], [0.7, 0.32], [0.84, 0.38],
    [0.86, 0.5], [0.78, 0.6], [0.64, 0.64], [0.5, 0.62], [0.36, 0.64], [0.22, 0.58],
    [0.14, 0.5],
  ]),
};

export function activeRegionPolygon(
  preset: RegionPresetId,
  customBorder: BorderPoint[],
  borderClosed: boolean,
): BorderPoint[] {
  if (preset === "custom-drawn" && borderClosed && customBorder.length >= 3) {
    return customBorder;
  }
  if (preset === "custom-drawn") return REGION_OUTLINES["united-states"];
  return REGION_OUTLINES[preset];
}
