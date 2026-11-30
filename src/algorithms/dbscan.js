const EARTH_RADIUS_KM = 6371.0088;
const rad = (d) => (d * Math.PI) / 180;

/** Great-circle distance in km between {lat,lng} points. */
export function haversineKm(a, b) {
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}

/**
 * DBSCAN using Haversine distance (O(n²) — fine for a prototype).
 * @param {{lat:number,lng:number}[]} points
 * @param {{epsKm?:number,minPts?:number}} opts  minPts counts the point itself.
 * @returns {number[]} label per point: 0..k-1 = cluster id, -1 = noise (kept visible).
 */
export function dbscan(points, { epsKm = 1, minPts = 3 } = {}) {
  const n = points.length;
  const labels = new Array(n).fill(undefined);
  const neighbours = (i) => {
    const out = [];
    for (let j = 0; j < n; j++) if (haversineKm(points[i], points[j]) <= epsKm) out.push(j);
    return out;
  };
  let cluster = 0;
  for (let i = 0; i < n; i++) {
    if (labels[i] !== undefined) continue;
    const nb = neighbours(i);
    if (nb.length < minPts) { labels[i] = -1; continue; }
    labels[i] = cluster;
    const seeds = [...nb];
    for (let k = 0; k < seeds.length; k++) {
      const q = seeds[k];
      if (labels[q] === -1) labels[q] = cluster; // border point
      if (labels[q] !== undefined) continue;
      labels[q] = cluster;
      const nb2 = neighbours(q);
      if (nb2.length >= minPts) seeds.push(...nb2);
    }
    cluster++;
  }
  return labels;
}
