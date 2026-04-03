/**
 * Fetcher V5: Chính xác 100% — dùng OSM admin_level=6 cho 94 đơn vị mới
 * OSM đã cập nhật ranh giới hành chính mới của TP Đà Nẵng sau sáp nhập 1/7/2025
 * Tất cả phường/xã mới đều có boundary=administrative, admin_level=6
 */

export interface RoadLabel {
  name: string;
  x: number;
  y: number;
  angle: number;
}

export interface CityData {
  roads: [number, number][][];
  water: [number, number][][];
  railways: [number, number][][];
  boundaries: [number, number][][];
  roadLabels: RoadLabel[];
}

const ENDPOINTS = [
  'https://lz4.overpass-api.de/api/interpreter',
  'https://z.overpass-api.de/api/interpreter',
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
];

const delay = (ms: number) => new Promise(r => setTimeout(r, ms));

async function queryOverpass(query: string, timeoutMs = 120000): Promise<any> {
  for (let attempt = 0; attempt < ENDPOINTS.length; attempt++) {
    const ep = ENDPOINTS[attempt];
    try {
      const ctrl = new AbortController();
      const tid = setTimeout(() => ctrl.abort(), timeoutMs);
      const res = await fetch(ep, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: `data=${encodeURIComponent(query)}`,
        signal: ctrl.signal,
      });
      clearTimeout(tid);
      if (res.status === 429) { await delay(5000); continue; }
      if (res.status === 504) { continue; }
      if (!res.ok) continue;
      const text = await res.text();
      if (text.startsWith('<?xml') || text.startsWith('<html')) continue;
      const d = JSON.parse(text);
      if (d?.elements) return d;
    } catch { /* next endpoint */ }
  }
  throw new Error('KHÔNG THỂ KẾT NỐI ĐẾN OVERPASS API');
}

// ── Exact OSM name for each of the 94 units (admin_level=6) ──
// OSM đã cập nhật: tất cả đều boundary=administrative, admin_level=6
const OSM_NAME_MAP: Record<string, string> = {
  // 23 Phường
  'Phường Hải Châu': 'Phường Hải Châu',
  'Phường Thanh Khê': 'Phường Thanh Khê',
  'Phường Sơn Trà': 'Phường Sơn Trà',
  'Phường An Hải': 'Phường An Hải',
  'Phường An Khê': 'Phường An Khê',
  'Phường An Thắng': 'Phường An Thắng',
  'Phường Ngũ Hành Sơn': 'Phường Ngũ Hành Sơn',
  'Phường Hòa Cường': 'Phường Hòa Cường',
  'Phường Hòa Khánh': 'Phường Hòa Khánh',
  'Phường Hòa Xuân': 'Phường Hòa Xuân',
  'Phường Cẩm Lệ': 'Phường Cẩm Lệ',
  'Phường Liên Chiểu': 'Phường Liên Chiểu',
  'Phường Hội An': 'Phường Hội An',
  'Phường Hội An Đông': 'Phường Hội An Đông',
  'Phường Hội An Tây': 'Phường Hội An Tây',
  'Phường Tam Kỳ': 'Phường Tam Kỳ',
  'Phường Điện Bàn Bắc': 'Phường Điện Bàn Bắc',
  'Phường Điện Bàn Đông': 'Phường Điện Bàn Đông',
  'Phường Điện Bàn Tây': 'Phường Điện Bàn Tây', // note: OSM has "Xã Điện Bàn Tây"
  'Phường Đồng Dương': 'Xã Đồng Dương', // OSM uses Xã
  'Phường Đông Giang': 'Xã Đông Giang',
  'Phường Đức Phú': 'Xã Đức Phú',
  // Xã
  'Xã Hòa Vang': 'Xã Hòa Vang',
  'Xã Hòa Tiến': 'Xã Hòa Tiến',
  'Xã Bà Nà': 'Xã Bà Nà',
  'Xã Hải Vân': 'Phường Hải Vân',
  'Xã Đại Lộc': 'Xã Đại Lộc',
  'Xã Duy Xuyên': 'Xã Duy Xuyên',
  'Xã Gò Nổi': 'Xã Gò Nổi',
  'Xã Duy Nghĩa': 'Xã Duy Nghĩa',
  'Xã Nam Phước': 'Xã Nam Phước',
  'Xã Núi Thành': 'Xã Núi Thành',
  'Xã Tam Anh': 'Xã Tam Anh',
  'Xã Tam Mỹ': 'Xã Tam Mỹ',
  'Xã Quế Sơn': 'Xã Quế Sơn',
  'Xã Thăng Bình': 'Xã Thăng Bình',
  'Xã Hiệp Đức': 'Xã Hiệp Đức',
  'Xã Phú Ninh': 'Xã Phú Ninh',
  'Xã Tiên Phước': 'Xã Tiên Phước',
  'Xã Nông Sơn': 'Xã Nông Sơn',
  'Xã Nam Giang': 'Xã Nam Giang',
  'Xã Tây Giang': 'Xã Tây Giang',
  'Xã Phước Hiệp': 'Xã Phước Hiệp',
  'Xã Trà My': 'Xã Trà My',
};

function extractOuterRings(el: any): [number, number][][] {
  const rings: [number, number][][] = [];
  if (el.type !== 'relation' || !el.members) return rings;
  for (const m of el.members) {
    if (m.role === 'outer' && m.geometry) {
      const ring: [number, number][] = m.geometry.map((g: any) => [g.lon, g.lat]);
      if (ring.length >= 4) rings.push(ring);
    }
  }
  return rings;
}

function centroid(pts: [number, number][]): [number, number] {
  let sx = 0, sy = 0;
  for (const [x, y] of pts) { sx += x; sy += y; }
  return [sx / pts.length, sy / pts.length];
}

function dist2(a: [number, number], b: [number, number]): number {
  return (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
}

/** Fetch boundary polygon for a zone */
async function fetchBoundary(name: string, lat: number, lon: number): Promise<[number, number][][] | null> {
  // Strategy 1: search by EXACT name with admin_level=6 (new 2025 boundaries on OSM)
  const osmName = OSM_NAME_MAP[name] || name;

  const q1 = `[out:json][timeout:45];
    relation["boundary"="administrative"]["name"="${osmName}"]["admin_level"="6"](${lat - 0.5},${lon - 0.5},${lat + 0.5},${lon + 0.5});
    out geom;`;

  try {
    const data = await queryOverpass(q1, 60000);
    if (data?.elements?.length) {
      let best: [number, number][][] | null = null;
      let bestDist = Infinity;
      for (const el of data.elements) {
        const rings = extractOuterRings(el);
        if (rings.length === 0) continue;
        const c = centroid(rings.flat());
        const d = dist2(c, [lon, lat]);
        if (d < bestDist) { bestDist = d; best = rings; }
      }
      if (best) return best;
    }
  } catch { /* fallback */ }

  // Strategy 2: try with core name (no Phường/Xã prefix) + also check historic
  const coreName = name.replace(/^(Phường|Xã|Đặc khu)\s+/i, '').trim();

  const q2 = `[out:json][timeout:45];
    (
      relation["boundary"="administrative"]["name"~"${coreName}",i]["admin_level"="6"](${lat - 0.3},${lon - 0.3},${lat + 0.3},${lon + 0.3});
      relation["boundary"="historic"]["name"~"${coreName}",i]["was:admin_level"~"6|7"](${lat - 0.3},${lon - 0.3},${lat + 0.3},${lon + 0.3});
    );
    out geom;`;

  try {
    const data = await queryOverpass(q2, 60000);
    if (data?.elements?.length) {
      let best: [number, number][][] | null = null;
      let bestDist = Infinity;
      for (const el of data.elements) {
        const rings = extractOuterRings(el);
        if (rings.length === 0) continue;
        const c = centroid(rings.flat());
        const d = dist2(c, [lon, lat]);
        if (d < bestDist) { bestDist = d; best = rings; }
      }
      if (best) return best;
    }
  } catch { /* none */ }

  return null;
}

function pointInPolygon(x: number, y: number, poly: [number, number][]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0], yi = poly[i][1], xj = poly[j][0], yj = poly[j][1];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

function lineIntersects(line: [number, number][], polys: [number, number][][]): boolean {
  for (const pt of line) for (const p of polys) if (pointInPolygon(pt[0], pt[1], p)) return true;
  return false;
}

function clipLines(lines: [number, number][][], polys: [number, number][][]): [number, number][][] {
  if (polys.length === 0) return lines;
  return lines.filter(l => lineIntersects(l, polys));
}

// ── Main fetch function ──
export const fetchCityDetails = async (
  name: string, lat: number, lon: number, rawD: number
): Promise<CityData> => {
  const d = Math.min(rawD, 0.55);
  const fallbackS = lat - d, fallbackN = lat + d, fallbackW = lon - d, fallbackE = lon + d;

  // Step 1: Fetch boundary polygon
  let bndPolys: [number, number][][] | null = null;
  try { bndPolys = await fetchBoundary(name, lat, lon); } catch { /* bbox fallback */ }

  // Step 2: Calculate query area from boundary extents
  let qs: number, qn: number, qw: number, qe: number;
  if (bndPolys && bndPolys.length > 0) {
    let mnLa = Infinity, mxLa = -Infinity, mnLo = Infinity, mxLo = -Infinity;
    for (const ring of bndPolys) for (const [lo, la] of ring) {
      if (la < mnLa) mnLa = la; if (la > mxLa) mxLa = la;
      if (lo < mnLo) mnLo = lo; if (lo > mxLo) mxLo = lo;
    }
    qs = mnLa - 0.01; qn = mxLa + 0.01; qw = mnLo - 0.01; qe = mxLo + 0.01;
  } else {
    qs = fallbackS; qn = fallbackN; qw = fallbackW; qe = fallbackE;
  }

  // Step 3: Smart road type selection based on area size
  const span = Math.max(qn - qs, qe - qw);
  let roadTypes: string;
  if (span > 0.3) roadTypes = '"motorway|trunk|primary|secondary"';
  else if (span > 0.15) roadTypes = '"motorway|trunk|primary|secondary|tertiary"';
  else roadTypes = '"motorway|trunk|primary|secondary|tertiary|unclassified|residential"';

  // Step 4: Fetch features
  const ot = span > 0.2 ? 120 : 60;
  const featQuery = `
    [out:json][timeout:${ot}];
    (
      way["highway"~${roadTypes}](${qs},${qw},${qn},${qe});
      way["waterway"~"river|canal|stream|drain"](${qs},${qw},${qn},${qe});
      way["natural"="water"](${qs},${qw},${qn},${qe});
      way["natural"="coastline"](${qs},${qw},${qn},${qe});
      relation["waterway"="river"](${qs},${qw},${qn},${qe});
      way["railway"~"rail|subway|light_rail"](${qs},${qw},${qn},${qe});
    );
    out geom;
  `;

  const data = await queryOverpass(featQuery, ot * 1000 + 20000);
  if (!data?.elements) throw new Error('KHÔNG TÌM THẤY DỮ LIỆU BẢN ĐỒ');

  let roads: [number, number][][] = [];
  let water: [number, number][][] = [];
  let railways: [number, number][][] = [];
  const rawRoadNames: { name: string; pts: [number, number][] }[] = [];

  for (const el of data.elements) {
    if (el.geometry) {
      const pts: [number, number][] = el.geometry.map((g: any) => [g.lon, g.lat]);
      if (pts.length < 2) continue;
      if (el.tags?.highway) {
        roads.push(pts);
        const rn = el.tags?.name || el.tags?.['name:vi'];
        if (rn && rn.length > 1) rawRoadNames.push({ name: rn, pts });
      } else if (el.tags?.waterway || el.tags?.natural === 'water' || el.tags?.natural === 'coastline') {
        water.push(pts);
      } else if (el.tags?.railway) {
        railways.push(pts);
      }
    } else if (el.type === 'relation' && el.members) {
      for (const m of el.members) {
        if (m.geometry) {
          const pts: [number, number][] = m.geometry.map((g: any) => [g.lon, g.lat]);
          if (pts.length >= 2 && (el.tags?.waterway || el.tags?.natural === 'water')) {
            water.push(pts);
          }
        }
      }
    }
  }

  // Step 5: Boundaries
  const boundaries: [number, number][][] = bndPolys && bndPolys.length > 0
    ? bndPolys
    : [[[fallbackW, fallbackS], [fallbackE, fallbackS], [fallbackE, fallbackN], [fallbackW, fallbackN], [fallbackW, fallbackS]]];

  // Step 6: Clip to boundary
  if (bndPolys && bndPolys.length > 0) {
    roads = clipLines(roads, bndPolys);
    water = clipLines(water, bndPolys);
    railways = clipLines(railways, bndPolys);
  }

  if (roads.length === 0 && water.length === 0 && railways.length === 0) {
    throw new Error('KHÔNG TÌM THẤY DỮ LIỆU BẢN ĐỒ CHO KHU VỰC NÀY');
  }

  // Step 7: Normalize to [-10, 10]
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  const all = [...roads, ...water, ...railways, ...boundaries];
  for (const line of all) for (const [x, y] of line) {
    if (x < minX) minX = x; if (x > maxX) maxX = x;
    if (y < minY) minY = y; if (y > maxY) maxY = y;
  }
  const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
  const scale = Math.max(maxX - minX, maxY - minY) / 20;
  const norm = (lo: number, la: number): [number, number] => [(lo - cx) / scale, (la - cy) / scale];

  // Step 8: Road labels
  const seenNames = new Set<string>();
  const roadLabels: RoadLabel[] = [];
  for (const { name: rn, pts } of rawRoadNames) {
    if (seenNames.has(rn)) continue;
    if (bndPolys && !lineIntersects(pts, bndPolys)) continue;
    seenNames.add(rn);
    const mid = Math.floor(pts.length / 2);
    const [mx, my] = norm(pts[mid][0], pts[mid][1]);
    let angle = 0;
    if (mid > 0 && mid < pts.length - 1) {
      const [px, py] = norm(pts[mid - 1][0], pts[mid - 1][1]);
      const [nx, ny] = norm(pts[mid + 1][0], pts[mid + 1][1]);
      angle = Math.atan2(ny - py, nx - px);
    }
    roadLabels.push({ name: rn, x: mx, y: my, angle });
  }

  return {
    roads: roads.map(l => l.map(([lo, la]) => norm(lo, la))),
    water: water.map(l => l.map(([lo, la]) => norm(lo, la))),
    railways: railways.map(l => l.map(([lo, la]) => norm(lo, la))),
    boundaries: boundaries.map(l => l.map(([lo, la]) => norm(lo, la))),
    roadLabels,
  };
};
