import type {
  AirQualityReading,
  RecreationalSpace,
  RecreationalSpaceInput,
  SpaceFilters,
} from '../types/greenair';

export function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function filterSpaces(
  spaces: RecreationalSpace[],
  filters: SpaceFilters
): RecreationalSpace[] {
  const queryNorm = normalizeText(filters.query);
  const activityNorm = normalizeText(filters.activity);
  const accessibilityNorm = normalizeText(filters.accessibilityFeature);

  return spaces.filter((space) => {
    if (filters.onlyAccessibleTrails) {
      const hasTrailAttr =
        space.hasAccessibleTrails ||
        space.accessibility.some((item) =>
          normalizeText(item).includes('senderos accesibles')
        );
      if (!hasTrailAttr) {
        return false;
      }
    }

    if (activityNorm && activityNorm !== 'todas') {
      const matchesActivity = space.activities.some(
        (act) => normalizeText(act) === activityNorm
      );
      if (!matchesActivity) {
        return false;
      }
    }

    if (accessibilityNorm && accessibilityNorm !== 'todas') {
      const matchesAcc = space.accessibility.some(
        (acc) => normalizeText(acc) === accessibilityNorm
      );
      if (!matchesAcc) {
        return false;
      }
    }

    if (queryNorm) {
      const haystack = normalizeText(
        [
          space.name,
          space.address,
          space.description,
          ...space.activities,
          ...space.accessibility,
          ...space.services,
        ].join(' ')
      );
      if (!haystack.includes(queryNorm)) {
        return false;
      }
    }

    return true;
  });
}

export function extractUniqueActivities(spaces: RecreationalSpace[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const space of spaces) {
    for (const act of space.activities) {
      const trimmed = act.trim();
      const key = normalizeText(trimmed);
      if (trimmed && !seen.has(key)) {
        seen.add(key);
        result.push(trimmed);
      }
    }
  }
  return result.sort((a, b) => a.localeCompare(b, 'es'));
}

export function extractUniqueAccessibilityFeatures(
  spaces: RecreationalSpace[]
): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const space of spaces) {
    for (const acc of space.accessibility) {
      const trimmed = acc.trim();
      const key = normalizeText(trimmed);
      if (trimmed && !seen.has(key)) {
        seen.add(key);
        result.push(trimmed);
      }
    }
  }
  return result.sort((a, b) => a.localeCompare(b, 'es'));
}

export function parseCommaSeparatedList(raw: string): string[] {
  const seen = new Set<string>();
  const items: string[] = [];
  for (const part of raw.split(',')) {
    const trimmed = part.trim();
    const key = normalizeText(trimmed);
    if (trimmed && !seen.has(key)) {
      seen.add(key);
      items.push(trimmed);
    }
  }
  return items;
}

export interface SpaceValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export function validateSpaceInput(
  input: RecreationalSpaceInput
): SpaceValidationResult {
  const errors: Record<string, string> = {};

  if (!input.name || input.name.trim().length < 2) {
    errors.name = 'Ingresa un nombre válido (mínimo 2 caracteres).';
  }
  if (!input.address || input.address.trim().length < 3) {
    errors.address = 'Ingresa una dirección válida (mínimo 3 caracteres).';
  }
  if (
    typeof input.latitude !== 'number' ||
    Number.isNaN(input.latitude) ||
    !Number.isFinite(input.latitude) ||
    input.latitude < -90 ||
    input.latitude > 90
  ) {
    errors.latitude = 'La latitud debe estar entre -90 y 90.';
  }
  if (
    typeof input.longitude !== 'number' ||
    Number.isNaN(input.longitude) ||
    !Number.isFinite(input.longitude) ||
    input.longitude < -180 ||
    input.longitude > 180
  ) {
    errors.longitude = 'La longitud debe estar entre -180 y 180.';
  }
  if (!input.schedule || input.schedule.trim().length < 3) {
    errors.schedule = 'Indica el horario de atención.';
  }
  if (!input.activities || input.activities.length === 0) {
    errors.activities = 'Agrega al menos una actividad.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function classifyEuropeanAqi(aqi: number | null): {
  category: string;
  severity: AirQualityReading['aqiSeverity'];
} {
  if (aqi === null || Number.isNaN(aqi)) {
    return { category: 'Sin datos', severity: 'unknown' };
  }
  if (aqi <= 20) {
    return { category: 'Buena', severity: 'good' };
  }
  if (aqi <= 40) {
    return { category: 'Razonable', severity: 'good' };
  }
  if (aqi <= 60) {
    return { category: 'Moderada', severity: 'moderate' };
  }
  if (aqi <= 80) {
    return { category: 'Desfavorable (sensibles)', severity: 'unhealthy-sensitive' };
  }
  return { category: 'Mala', severity: 'unhealthy' };
}

export function classifyUsAqi(aqi: number | null): {
  category: string;
  severity: AirQualityReading['aqiSeverity'];
} {
  if (aqi === null || Number.isNaN(aqi)) {
    return { category: 'Sin datos', severity: 'unknown' };
  }
  if (aqi <= 50) {
    return { category: 'Buena', severity: 'good' };
  }
  if (aqi <= 100) {
    return { category: 'Moderada', severity: 'moderate' };
  }
  if (aqi <= 150) {
    return { category: 'Dañina para grupos sensibles', severity: 'unhealthy-sensitive' };
  }
  return { category: 'Dañina para la salud', severity: 'unhealthy' };
}
