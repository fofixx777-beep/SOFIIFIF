import test from 'node:test';
import assert from 'node:assert/strict';
import {
  classifyEuropeanAqi,
  classifyUsAqi,
  extractUniqueAccessibilityFeatures,
  extractUniqueActivities,
  filterSpaces,
  parseCommaSeparatedList,
  validateSpaceInput,
} from './spacesLogic';
import type { RecreationalSpace } from '../types/greenair';

const SAMPLE_SPACES: RecreationalSpace[] = [
  {
    id: '1',
    name: 'Parque Ñu Guasu',
    address: 'Av. Autopista, Luque',
    contact: '+595 21 645 120',
    latitude: -25.2636,
    longitude: -57.53,
    activities: ['Caminata', 'Ciclismo'],
    schedule: '05:00 - 21:30',
    accessibility: ['Senderos accesibles', 'Rampas de acceso'],
    hasAccessibleTrails: true,
    services: ['Estacionamiento', 'Bebederos'],
    description: 'Parque metropolitano.',
  },
  {
    id: '2',
    name: 'Parque Guasu Metropolitano',
    address: 'Madame Lynch, Asunción',
    contact: '+595 21 670 310',
    latitude: -25.2584,
    longitude: -57.5425,
    activities: ['Senderismo', 'Ciclismo'],
    schedule: '05:30 - 20:00',
    accessibility: ['Estacionamiento accesible'],
    hasAccessibleTrails: false,
    services: ['Sanitarios'],
    description: 'Reserva de humedales.',
  },
];

test('filterSpaces filters independently by accessible trails', () => {
  const result = filterSpaces(SAMPLE_SPACES, {
    query: '',
    activity: 'todas',
    accessibilityFeature: 'todas',
    onlyAccessibleTrails: true,
  });
  assert.equal(result.length, 1);
  assert.equal(result[0].name, 'Parque Ñu Guasu');
});

test('filterSpaces filters combined activity + accessibility attribute + query', () => {
  const result = filterSpaces(SAMPLE_SPACES, {
    query: 'guasu',
    activity: 'Ciclismo',
    accessibilityFeature: 'Estacionamiento accesible',
    onlyAccessibleTrails: false,
  });
  assert.equal(result.length, 1);
  assert.equal(result[0].id, '2');
});

test('extractUniqueActivities and extractUniqueAccessibilityFeatures deduplicate and sort', () => {
  assert.deepEqual(extractUniqueActivities(SAMPLE_SPACES), [
    'Caminata',
    'Ciclismo',
    'Senderismo',
  ]);
  assert.deepEqual(extractUniqueAccessibilityFeatures(SAMPLE_SPACES), [
    'Estacionamiento accesible',
    'Rampas de acceso',
    'Senderos accesibles',
  ]);
});

test('parseCommaSeparatedList trims and deduplicates accent-insensitively', () => {
  assert.deepEqual(parseCommaSeparatedList(' Caminata, ciclismo , Caminata, '), [
    'Caminata',
    'ciclismo',
  ]);
});

test('validateSpaceInput rejects invalid coordinates and empty required fields', () => {
  const invalid = validateSpaceInput({
    name: 'A',
    address: 'X',
    contact: '',
    latitude: 120,
    longitude: -200,
    activities: [],
    schedule: '',
    accessibility: [],
    hasAccessibleTrails: false,
    services: [],
    description: '',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.name);
  assert.ok(invalid.errors.address);
  assert.ok(invalid.errors.latitude);
  assert.ok(invalid.errors.longitude);
  assert.ok(invalid.errors.activities);
  assert.ok(invalid.errors.schedule);
});

test('AQI classifiers return accurate Spanish categories and severities', () => {
  assert.deepEqual(classifyEuropeanAqi(18), { category: 'Buena', severity: 'good' });
  assert.deepEqual(classifyEuropeanAqi(39), { category: 'Razonable', severity: 'good' });
  assert.deepEqual(classifyEuropeanAqi(55), { category: 'Moderada', severity: 'moderate' });
  assert.deepEqual(classifyUsAqi(50), { category: 'Buena', severity: 'good' });
  assert.deepEqual(classifyUsAqi(120), {
    category: 'Dañina para grupos sensibles',
    severity: 'unhealthy-sensitive',
  });
  assert.deepEqual(classifyUsAqi(null), { category: 'Sin datos', severity: 'unknown' });
});
