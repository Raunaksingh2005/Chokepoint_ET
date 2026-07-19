
export type CorridorId = "hormuz" | "bab_el_mandeb" | "suez" | "cape_route";

export interface Corridor {
  id: CorridorId;
  name: string;
  description: string;
  indiaVolumeSharePct: number;
  coordinates: { lat: number; lng: number }[]; // simplified polyline for map rendering
  baseline: {
    sanctionsPressure: number; // 0-100
    congestionIndex: number; // 0-100
    historicalVolatility: number; // 0-100, how prone this corridor is to shocks
  };
  newsQueryTerms: string[]; // terms used to pull relevant live signals for this corridor
}

export interface Supplier {
  id: string;
  name: string;
  country: string;
  grade: string; // crude grade
  corridor: CorridorId; // primary corridor this supplier's route to India depends on
  priceDifferentialUsd: number;
  tankerAvailabilityIndex: number; // 0-100, higher = more available
  destPortCongestionIndex: number; // 0-100, higher = more congested (Indian receiving ports)
  refineryGradeCompatibility: number; // 0-100, higher = better fit for Indian refinery slate
  transitDays: number;
  sanctioned: boolean; // hard constraint - excluded from recommendations if true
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

export const SUPPLIERS: Supplier[] = [
  {
    id: "saudi-arab-light",
    name: "Saudi Aramco",
    country: "Saudi Arabia",
    grade: "Arab Light",
    corridor: "hormuz",
    priceDifferentialUsd: 1.2,
    tankerAvailabilityIndex: 82,
    destPortCongestionIndex: 34,
    refineryGradeCompatibility: 92,
    transitDays: 9,
    sanctioned: false,
  },
  {
    id: "iraq-basra",
    name: "SOMO (Iraq)",
    country: "Iraq",
    grade: "Basra Medium",
    corridor: "hormuz",
    priceDifferentialUsd: -0.8,
    tankerAvailabilityIndex: 75,
    destPortCongestionIndex: 34,
    refineryGradeCompatibility: 88,
    transitDays: 10,
    sanctioned: false,
  },
  {
    id: "uae-murban",
    name: "ADNOC",
    country: "UAE",
    grade: "Murban",
    corridor: "hormuz",
    priceDifferentialUsd: 2.1,
    tankerAvailabilityIndex: 80,
    destPortCongestionIndex: 34,
    refineryGradeCompatibility: 85,
    transitDays: 8,
    sanctioned: false,
  },
  {
    id: "iran-heavy",
    name: "NIOC (Iran)",
    country: "Iran",
    grade: "Iranian Heavy",
    corridor: "hormuz",
    priceDifferentialUsd: -6.5,
    tankerAvailabilityIndex: 40,
    destPortCongestionIndex: 34,
    refineryGradeCompatibility: 70,
    transitDays: 9,
    sanctioned: true,
  },
  {
    id: "russia-urals",
    name: "Rosneft",
    country: "Russia",
    grade: "Urals",
    corridor: "cape_route",
    priceDifferentialUsd: -4.2,
    tankerAvailabilityIndex: 60,
    destPortCongestionIndex: 34,
    refineryGradeCompatibility: 80,
    transitDays: 22,
    sanctioned: false,
  },
  {
    id: "us-wti",
    name: "US Gulf Coast Exporters",
    country: "United States",
    grade: "WTI Midland",
    corridor: "cape_route",
    priceDifferentialUsd: 3.4,
    tankerAvailabilityIndex: 70,
    destPortCongestionIndex: 34,
    refineryGradeCompatibility: 65,
    transitDays: 24,
    sanctioned: false,
  },
  {
    id: "nigeria-bonny",
    name: "NNPC",
    country: "Nigeria",
    grade: "Bonny Light",
    corridor: "cape_route",
    priceDifferentialUsd: 1.8,
    tankerAvailabilityIndex: 55,
    destPortCongestionIndex: 34,
    refineryGradeCompatibility: 78,
    transitDays: 18,
    sanctioned: false,
  },
  {
    id: "west-africa-suez",
    name: "West African Consortium",
    country: "Angola",
    grade: "Girassol",
    corridor: "suez",
    priceDifferentialUsd: 1.0,
    tankerAvailabilityIndex: 58,
    destPortCongestionIndex: 34,
    refineryGradeCompatibility: 74,
    transitDays: 16,
    sanctioned: false,
  },
];

export const SPR_COVER_DAYS_BASELINE = 9.5;
export const INDIA_IMPORT_DEPENDENCE_PCT = 88;
export const AVG_DAILY_IMPORT_BARRELS = 4_800_000; // approx, documented assumption
