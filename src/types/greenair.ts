export interface RecreationalSpace {
  id: string;
  name: string;
  address: string;
  contact: string;
  latitude: number;
  longitude: number;
  activities: string[];
  schedule: string;
  accessibility: string[];
  hasAccessibleTrails: boolean;
  services: string[];
  description: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface RecreationalSpaceInput {
  name: string;
  address: string;
  contact: string;
  latitude: number;
  longitude: number;
  activities: string[];
  schedule: string;
  accessibility: string[];
  hasAccessibleTrails: boolean;
  services: string[];
  description: string;
}

export interface SpaceFilters {
  query: string;
  activity: string;
  accessibilityFeature: string;
  onlyAccessibleTrails: boolean;
}

export interface AirQualityPollutant {
  code: string;
  label: string;
  value: number | null;
  unit: string;
}

export interface AirQualityReading {
  available: boolean;
  latitude: number;
  longitude: number;
  aqi: number | null;
  aqiScale: 'EAQI' | 'USAQI' | 'WAQI';
  aqiCategory: string;
  aqiSeverity: 'good' | 'moderate' | 'unhealthy-sensitive' | 'unhealthy' | 'unknown';
  pm25: number | null;
  pm10: number | null;
  unit: string;
  measuredAt: string | null;
  timezone: string | null;
  source: string;
  pollutants: AirQualityPollutant[];
  message?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface AuthStatusResponse {
  mode: 'env' | 'claimed' | 'unclaimed';
  authenticated: boolean;
  storageBackend: 'supabase' | 'local';
}
