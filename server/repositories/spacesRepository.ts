import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import type {
  RecreationalSpace,
  RecreationalSpaceInput,
} from '../../src/types/greenair.ts';
import { getSupabaseAdminClient, isSupabaseConfigured } from '../lib/supabase.ts';

const DATA_DIR = path.resolve(process.cwd(), 'server', 'data');
const LOCAL_SPACES_FILE = path.join(DATA_DIR, 'spaces.local.json');

export const INITIAL_ASUNCION_SPACES: RecreationalSpace[] = [
  {
    id: '11111111-1111-4111-8111-111111111101',
    name: 'Parque Ñu Guasu',
    address: 'Av. Autopista Silvio Pettirossi, Luque / Asunción',
    contact: '+595 21 645 120 · mopc.gov.py',
    latitude: -25.2636,
    longitude: -57.53,
    activities: ['Caminata', 'Ciclismo', 'Running', 'Deportes', 'Picnic'],
    schedule: '05:00 - 21:30 (Lunes a Domingo)',
    accessibility: [
      'Senderos accesibles',
      'Rampas de acceso',
      'Baños adaptados',
      'Estacionamiento accesible',
    ],
    hasAccessibleTrails: true,
    services: [
      'Estacionamiento',
      'Bebederos',
      'Sanitarios',
      'Canchas deportivas',
      'Alquiler de bicicletas',
      'Seguridad 24h',
    ],
    description:
      'Principal parque metropolitano de área verde continua con circuito pavimentado de 5 km ideal para caminatas, ciclismo y recreación familiar.',
  },
  {
    id: '11111111-1111-4111-8111-111111111102',
    name: 'Parque de la Salud (IPS)',
    address: 'Av. Sargento Marecos y Federación Rusa, Barrio Santo Domingo, Asunción',
    contact: '+595 21 290 136 · ips.gov.py',
    latitude: -25.2747,
    longitude: -57.5718,
    activities: ['Caminata', 'Yoga', 'Running', 'Gimnasia al aire libre'],
    schedule: '05:00 - 21:00 (Lunes a Domingo)',
    accessibility: [
      'Senderos accesibles',
      'Rampas de acceso',
      'Señalización táctil',
      'Baños adaptados',
    ],
    hasAccessibleTrails: true,
    services: [
      'Bebederos',
      'Sanitarios',
      'Estacionamiento',
      'Primeros auxilios',
      'Máquinas de ejercicio',
    ],
    description:
      'Espacio arbolado enfocado en bienestar físico, con circuito peatonal llano y pavimentado apto para sillas de ruedas y adultos mayores.',
  },
  {
    id: '11111111-1111-4111-8111-111111111103',
    name: 'Parque Guasu Metropolitano',
    address: 'Av. Madame Lynch casi Autopista, Asunción',
    contact: '+595 21 670 310 · mades.gov.py',
    latitude: -25.2584,
    longitude: -57.5425,
    activities: ['Senderismo', 'Avistamiento de aves', 'Ciclismo', 'Caminata'],
    schedule: '05:30 - 20:00 (Lunes a Domingo)',
    accessibility: ['Estacionamiento accesible', 'Área de descanso sombreada'],
    hasAccessibleTrails: false,
    services: ['Estacionamiento', 'Sanitarios', 'Miradores de fauna', 'Guardaparques'],
    description:
      'Reserva urbana de humedales y senderos naturales de tierra con rica biodiversidad de aves y vegetación nativa del arroyo Itay.',
  },
  {
    id: '11111111-1111-4111-8111-111111111104',
    name: 'Costanera de Asunción — Parque Bicentenario',
    address: 'Av. Costanera José Asunción Flores, Bahía de Asunción',
    contact: '+595 21 663 300 · asuncion.gov.py',
    latitude: -25.2768,
    longitude: -57.6285,
    activities: [
      'Ciclismo',
      'Caminata',
      'Patín / Skate',
      'Picnic',
      'Eventos culturales',
    ],
    schedule: 'Abierto 24 horas',
    accessibility: [
      'Senderos accesibles',
      'Rampas de acceso',
      'Veredas niveladas',
    ],
    hasAccessibleTrails: true,
    services: [
      'Ciclovía iluminada',
      'Alquiler de bicicletas',
      'Puestos gastronómicos',
      'Sanitarios',
      'Vigilancia municipal',
    ],
    description:
      'Paseo ribereño amplio frente a la Bahía de Asunción con bicisenda continua, veredas accesibles y espacios abiertos al viento del río Paraguay.',
  },
  {
    id: '11111111-1111-4111-8111-111111111105',
    name: 'Jardín Botánico y Zoológico de Asunción',
    address: 'Av. Primer Presidente y Artigas, Barrio Santísima Trinidad, Asunción',
    contact: '+595 21 290 480 · asuncion.gov.py',
    latitude: -25.2554,
    longitude: -57.5707,
    activities: [
      'Senderismo',
      'Picnic',
      'Educación ambiental',
      'Caminata',
      'Avistamiento de aves',
    ],
    schedule: '08:00 - 17:00 (Martes a Domingo)',
    accessibility: [
      'Senderos accesibles',
      'Rampas en zona histórica',
      'Estacionamiento accesible',
    ],
    hasAccessibleTrails: true,
    services: [
      'Museo Histórico',
      'Sanitarios',
      'Áreas de picnic',
      'Estacionamiento',
      'Guías ambientales',
    ],
    description:
      'Pulmón verde histórico de más de 240 hectáreas con bosque nativo, herbarios, senderos sombreados y áreas recreativas.',
  },
  {
    id: '11111111-1111-4111-8111-111111111106',
    name: 'Parque Carlos Antonio López',
    address: 'Av. Carlos Antonio López y Testanova, Barrio Sajonia, Asunción',
    contact: '+595 21 421 890 · asuncion.gov.py',
    latitude: -25.2845,
    longitude: -57.6562,
    activities: ['Deportes', 'Caminata', 'Juegos infantiles', 'Picnic'],
    schedule: '06:00 - 22:00 (Lunes a Domingo)',
    accessibility: ['Rampas de acceso'],
    hasAccessibleTrails: false,
    services: [
      'Canchas multiuso',
      'Parque infantil',
      'Iluminación nocturna',
      'Bancos',
    ],
    description:
      'Parque elevado tradicional del barrio Sajonia con vistas panorámicas de la ciudad, árboles añosos y áreas deportivas barriales.',
  },
];

interface SupabaseSpaceRow {
  id: string;
  name: string;
  address: string;
  contact: string;
  latitude: number;
  longitude: number;
  activities: string[];
  schedule: string;
  accessibility: string[];
  has_accessible_trails: boolean;
  services: string[];
  description: string;
  created_at?: string;
  updated_at?: string;
}

function mapSupabaseRow(row: SupabaseSpaceRow): RecreationalSpace {
  return {
    id: row.id,
    name: row.name,
    address: row.address,
    contact: row.contact ?? '',
    latitude: Number(row.latitude),
    longitude: Number(row.longitude),
    activities: Array.isArray(row.activities) ? row.activities : [],
    schedule: row.schedule ?? '',
    accessibility: Array.isArray(row.accessibility) ? row.accessibility : [],
    hasAccessibleTrails: Boolean(row.has_accessible_trails),
    services: Array.isArray(row.services) ? row.services : [],
    description: row.description ?? '',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapInputToSupabaseRow(input: RecreationalSpaceInput) {
  const accessibilityList = input.hasAccessibleTrails
    ? Array.from(
        new Set([
          'Senderos accesibles',
          ...input.accessibility.filter(Boolean),
        ])
      )
    : input.accessibility.filter(Boolean);

  return {
    name: input.name.trim(),
    address: input.address.trim(),
    contact: input.contact.trim(),
    latitude: Number(input.latitude),
    longitude: Number(input.longitude),
    activities: input.activities.filter(Boolean),
    schedule: input.schedule.trim(),
    accessibility: accessibilityList,
    has_accessible_trails: Boolean(input.hasAccessibleTrails),
    services: input.services.filter(Boolean),
    description: input.description.trim(),
  };
}

async function ensureLocalSpacesFile(): Promise<RecreationalSpace[]> {
  try {
    const raw = await fs.readFile(LOCAL_SPACES_FILE, 'utf8');
    const parsed = JSON.parse(raw) as RecreationalSpace[];
    if (Array.isArray(parsed)) {
      return parsed;
    }
  } catch {
    // Initialize with deterministic seed data
  }
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(
    LOCAL_SPACES_FILE,
    JSON.stringify(INITIAL_ASUNCION_SPACES, null, 2),
    'utf8'
  );
  return INITIAL_ASUNCION_SPACES;
}

async function writeLocalSpacesFile(
  spaces: RecreationalSpace[]
): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(
    LOCAL_SPACES_FILE,
    JSON.stringify(spaces, null, 2),
    'utf8'
  );
}

export async function listSpaces(): Promise<RecreationalSpace[]> {
  const supabase = getSupabaseAdminClient();
  if (supabase && isSupabaseConfigured()) {
    const { data, error } = await supabase
      .from('recreational_spaces')
      .select('*')
      .order('name', { ascending: true });

    if (error) {
      throw new Error(`Error consultando Supabase: ${error.message}`);
    }
    return ((data as SupabaseSpaceRow[]) || []).map(mapSupabaseRow);
  }

  const local = await ensureLocalSpacesFile();
  return [...local].sort((a, b) => a.name.localeCompare(b.name, 'es'));
}

export async function getSpaceById(
  id: string
): Promise<RecreationalSpace | null> {
  const supabase = getSupabaseAdminClient();
  if (supabase && isSupabaseConfigured()) {
    const { data, error } = await supabase
      .from('recreational_spaces')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) {
      throw new Error(`Error consultando espacio en Supabase: ${error.message}`);
    }
    return data ? mapSupabaseRow(data as SupabaseSpaceRow) : null;
  }

  const local = await ensureLocalSpacesFile();
  return local.find((item) => item.id === id) || null;
}

export async function createSpace(
  input: RecreationalSpaceInput
): Promise<RecreationalSpace> {
  const payload = mapInputToSupabaseRow(input);
  const supabase = getSupabaseAdminClient();
  if (supabase && isSupabaseConfigured()) {
    const { data, error } = await supabase
      .from('recreational_spaces')
      .insert(payload)
      .select('*')
      .single();

    if (error) {
      throw new Error(`Error creando espacio en Supabase: ${error.message}`);
    }
    return mapSupabaseRow(data as SupabaseSpaceRow);
  }

  const local = await ensureLocalSpacesFile();
  const now = new Date().toISOString();
  const created: RecreationalSpace = {
    id: crypto.randomUUID(),
    name: payload.name,
    address: payload.address,
    contact: payload.contact,
    latitude: payload.latitude,
    longitude: payload.longitude,
    activities: payload.activities,
    schedule: payload.schedule,
    accessibility: payload.accessibility,
    hasAccessibleTrails: payload.has_accessible_trails,
    services: payload.services,
    description: payload.description,
    createdAt: now,
    updatedAt: now,
  };
  await writeLocalSpacesFile([...local, created]);
  return created;
}

export async function updateSpace(
  id: string,
  input: RecreationalSpaceInput
): Promise<RecreationalSpace | null> {
  const payload = mapInputToSupabaseRow(input);
  const supabase = getSupabaseAdminClient();
  if (supabase && isSupabaseConfigured()) {
    const { data, error } = await supabase
      .from('recreational_spaces')
      .update(payload)
      .eq('id', id)
      .select('*')
      .maybeSingle();

    if (error) {
      throw new Error(`Error actualizando espacio en Supabase: ${error.message}`);
    }
    return data ? mapSupabaseRow(data as SupabaseSpaceRow) : null;
  }

  const local = await ensureLocalSpacesFile();
  const index = local.findIndex((item) => item.id === id);
  if (index === -1) {
    return null;
  }

  const updated: RecreationalSpace = {
    ...local[index],
    name: payload.name,
    address: payload.address,
    contact: payload.contact,
    latitude: payload.latitude,
    longitude: payload.longitude,
    activities: payload.activities,
    schedule: payload.schedule,
    accessibility: payload.accessibility,
    hasAccessibleTrails: payload.has_accessible_trails,
    services: payload.services,
    description: payload.description,
    updatedAt: new Date().toISOString(),
  };
  const next = [...local];
  next[index] = updated;
  await writeLocalSpacesFile(next);
  return updated;
}

export async function deleteSpace(id: string): Promise<boolean> {
  const supabase = getSupabaseAdminClient();
  if (supabase && isSupabaseConfigured()) {
    const { data, error } = await supabase
      .from('recreational_spaces')
      .delete()
      .eq('id', id)
      .select('id');

    if (error) {
      throw new Error(`Error eliminando espacio en Supabase: ${error.message}`);
    }
    return Array.isArray(data) && data.length > 0;
  }

  const local = await ensureLocalSpacesFile();
  const next = local.filter((item) => item.id !== id);
  if (next.length === local.length) {
    return false;
  }
  await writeLocalSpacesFile(next);
  return true;
}
