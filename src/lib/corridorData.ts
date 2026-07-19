export interface Corridor {
  id: string;
  name: string;
  description: string;
  indiaVolumeSharePct: number;
  coordinates: { lat: number; lng: number }[];
  baseline: {
    sanctionsPressure: number;
    congestionIndex: number;
    historicalVolatility: number;
  };
  newsQueryTerms: string[];
}

export const CORRIDORS: Corridor[] = [
  {
    id: "hormuz",
    name: "Strait of Hormuz",
    description: "Primary artery for Gulf crude — Saudi, Iraqi, UAE, Iranian barrels all transit here.",
    indiaVolumeSharePct: 42,
    coordinates: [
      { lat: 26.6, lng: 56.3 },
      { lat: 26.2, lng: 56.6 },
      { lat: 25.4, lng: 57.0 },
    ],
    baseline: { sanctionsPressure: 55, congestionIndex: 38, historicalVolatility: 78 },
    newsQueryTerms: ["Strait of Hormuz", "Iran oil sanctions", "Persian Gulf tanker"],
  },
  {
    id: "bab_el_mandeb",
    name: "Bab-el-Mandeb / Red Sea",
    description: "Red Sea corridor toward Suez — exposed to Houthi attacks on shipping lanes.",
    indiaVolumeSharePct: 12,
    coordinates: [
      { lat: 12.6, lng: 43.3 },
      { lat: 14.5, lng: 41.8 },
      { lat: 20.0, lng: 38.5 },
    ],
    baseline: { sanctionsPressure: 20, congestionIndex: 45, historicalVolatility: 82 },
    newsQueryTerms: ["Red Sea shipping attack", "Houthi tanker", "Bab-el-Mandeb"],
  },
  {
    id: "suez",
    name: "Suez Canal",
    description: "Shortest route for Atlantic-basin and Mediterranean grades to reach India.",
    indiaVolumeSharePct: 8,
    coordinates: [
      { lat: 31.3, lng: 32.3 },
      { lat: 30.5, lng: 32.3 },
      { lat: 29.9, lng: 32.6 },
    ],
    baseline: { sanctionsPressure: 10, congestionIndex: 30, historicalVolatility: 40 },
    newsQueryTerms: ["Suez Canal shipping", "Suez Canal disruption"],
  },
  {
    id: "cape_route",
    name: "Cape of Good Hope (alternate)",
    description: "Long-haul detour around Africa — slower and costlier, but bypasses Hormuz and Red Sea risk entirely.",
    indiaVolumeSharePct: 6,
    coordinates: [
      { lat: -34.4, lng: 18.5 },
      { lat: -30.0, lng: 17.0 },
      { lat: -15.0, lng: 12.0 },
    ],
    baseline: { sanctionsPressure: 5, congestionIndex: 15, historicalVolatility: 12 },
    newsQueryTerms: ["Cape of Good Hope shipping route", "tanker reroute Africa"],
  },
];
