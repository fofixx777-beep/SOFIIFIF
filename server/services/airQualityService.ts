import type {
  AirQualityPollutant,
  AirQualityReading,
} from '../../src/types/greenair.ts';
import {
  classifyEuropeanAqi,
  classifyUsAqi,
} from '../../src/utils/spacesLogic.ts';
import { getServerConfig } from '../config/env.ts';

interface OpenMeteoAirQualityResponse {
  latitude?: number;
  longitude?: number;
  timezone?: string;
  current_units?: Record<string, string>;
  current?: {
    time?: string;
    european_aqi?: number | null;
    us_aqi?: number | null;
    pm10?: number | null;
    pm2_5?: number | null;
    carbon_monoxide?: number | null;
    nitrogen_dioxide?: number | null;
    ozone?: number | null;
  };
  error?: boolean;
  reason?: string;
}

interface WaqiResponse {
  status?: string;
  data?: {
    aqi?: number | string;
    time?: { iso?: string; tz?: string };
    city?: { name?: string };
    iaqi?: {
      pm25?: { v?: number };
      pm10?: { v?: number };
      o3?: { v?: number };
      no2?: { v?: number };
      co?: { v?: number };
    };
  };
}

function toFiniteOrNull(val: unknown): number | null {
  if (typeof val === 'number' && Number.isFinite(val)) {
    return val;
  }
  return null;
}

async function fetchFromWaqi(
  lat: number,
  lng: number,
  token: string
): Promise<AirQualityReading | null> {
  const url = `https://api.waqi.info/feed/geo:${encodeURIComponent(
    String(lat)
  )};${encodeURIComponent(String(lng))}/?token=${encodeURIComponent(token)}`;

  const res = await fetch(url, {
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) {
    return null;
  }
  const payload = (await res.json()) as WaqiResponse;
  if (payload.status !== 'ok' || !payload.data) {
    return null;
  }
  const rawAqi = Number(payload.data.aqi);
  const aqi = Number.isFinite(rawAqi) ? rawAqi : null;
  const pm25 = toFiniteOrNull(payload.data.iaqi?.pm25?.v);
  const pm10 = toFiniteOrNull(payload.data.iaqi?.pm10?.v);

  if (aqi === null && pm25 === null && pm10 === null) {
    return null;
  }

  const { category, severity } = classifyUsAqi(aqi);
  const stationName = payload.data.city?.name
    ? `WAQI / AQICN (${payload.data.city.name})`
    : 'WAQI / AQICN';

  const pollutants: AirQualityPollutant[] = [
    { code: 'PM2.5', label: 'Material particulado PM2.5', value: pm25, unit: 'µg/m³' },
    { code: 'PM10', label: 'Material particulado PM10', value: pm10, unit: 'µg/m³' },
    {
      code: 'O3',
      label: 'Ozono (O₃)',
      value: toFiniteOrNull(payload.data.iaqi?.o3?.v),
      unit: 'µg/m³',
    },
    {
      code: 'NO2',
      label: 'Dióxido de nitrógeno (NO₂)',
      value: toFiniteOrNull(payload.data.iaqi?.no2?.v),
      unit: 'µg/m³',
    },
    {
      code: 'CO',
      label: 'Monóxido de carbono (CO)',
      value: toFiniteOrNull(payload.data.iaqi?.co?.v),
      unit: 'µg/m³',
    },
  ];

  return {
    available: true,
    latitude: lat,
    longitude: lng,
    aqi,
    aqiScale: 'WAQI',
    aqiCategory: category,
    aqiSeverity: severity,
    pm25,
    pm10,
    unit: 'µg/m³',
    measuredAt: payload.data.time?.iso || null,
    timezone: payload.data.time?.tz || null,
    source: stationName,
    pollutants,
  };
}

export async function fetchRealAirQuality(
  lat: number,
  lng: number
): Promise<AirQualityReading> {
  const { waqiApiToken } = getServerConfig();

  if (waqiApiToken) {
    try {
      const waqiReading = await fetchFromWaqi(lat, lng, waqiApiToken);
      if (waqiReading) {
        return waqiReading;
      }
    } catch {
      // Fall through to Open-Meteo if WAQI station lookup fails or has no coverage
    }
  }

  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lng),
    current:
      'european_aqi,us_aqi,pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,ozone',
    timezone: 'auto',
  });

  const url = `https://air-quality-api.open-meteo.com/v1/air-quality?${params.toString()}`;
  const response = await fetch(url, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(9000),
  });

  if (!response.ok) {
    throw new Error(
      `La API ambiental respondió con estado HTTP ${response.status}.`
    );
  }

  const data = (await response.json()) as OpenMeteoAirQualityResponse;
  if (data.error) {
    throw new Error(
      data.reason || 'Error en la respuesta del proveedor ambiental.'
    );
  }

  const current = data.current;
  const units = data.current_units || {};

  const europeanAqi = toFiniteOrNull(current?.european_aqi);
  const usAqi = toFiniteOrNull(current?.us_aqi);
  const pm25 = toFiniteOrNull(current?.pm2_5);
  const pm10 = toFiniteOrNull(current?.pm10);
  const co = toFiniteOrNull(current?.carbon_monoxide);
  const no2 = toFiniteOrNull(current?.nitrogen_dioxide);
  const o3 = toFiniteOrNull(current?.ozone);

  const hasAnyMeasurement =
    europeanAqi !== null ||
    usAqi !== null ||
    pm25 !== null ||
    pm10 !== null;

  if (!current || !hasAnyMeasurement) {
    return {
      available: false,
      latitude: lat,
      longitude: lng,
      aqi: null,
      aqiScale: 'EAQI',
      aqiCategory: 'Sin cobertura',
      aqiSeverity: 'unknown',
      pm25: null,
      pm10: null,
      unit: units.pm2_5 || 'µg/m³',
      measuredAt: current?.time || null,
      timezone: data.timezone || null,
      source: 'Open-Meteo Air Quality API',
      pollutants: [],
      message:
        'No hay cobertura de mediciones ambientales disponible para las coordenadas seleccionadas.',
    };
  }

  const primaryAqi = europeanAqi ?? usAqi;
  const aqiScale: AirQualityReading['aqiScale'] =
    europeanAqi !== null ? 'EAQI' : 'USAQI';
  const classification =
    aqiScale === 'EAQI'
      ? classifyEuropeanAqi(primaryAqi)
      : classifyUsAqi(primaryAqi);

  const particleUnit = units.pm2_5 || units.pm10 || 'µg/m³';

  const pollutants: AirQualityPollutant[] = [
    {
      code: 'PM2.5',
      label: 'Partículas finas PM2.5',
      value: pm25,
      unit: units.pm2_5 || particleUnit,
    },
    {
      code: 'PM10',
      label: 'Partículas PM10',
      value: pm10,
      unit: units.pm10 || particleUnit,
    },
    {
      code: 'O3',
      label: 'Ozono troposférico (O₃)',
      value: o3,
      unit: units.ozone || particleUnit,
    },
    {
      code: 'NO2',
      label: 'Dióxido de nitrógeno (NO₂)',
      value: no2,
      unit: units.nitrogen_dioxide || particleUnit,
    },
    {
      code: 'CO',
      label: 'Monóxido de carbono (CO)',
      value: co,
      unit: units.carbon_monoxide || particleUnit,
    },
  ];

  return {
    available: true,
    latitude: data.latitude ?? lat,
    longitude: data.longitude ?? lng,
    aqi: primaryAqi,
    aqiScale,
    aqiCategory: classification.category,
    aqiSeverity: classification.severity,
    pm25,
    pm10,
    unit: particleUnit,
    measuredAt: current.time || null,
    timezone: data.timezone || null,
    source: 'Open-Meteo Air Quality API (CAMS Copernicus)',
    pollutants,
  };
}
