import { Router } from 'express';
import { getServerConfig } from '../config/env.ts';
import {
  claimInitialAdminPassword,
  extractBearerToken,
  getAuthMode,
  issueAdminToken,
  requireAdminAuth,
  verifyAdminPassword,
  verifyAdminToken,
} from '../lib/auth.ts';
import { isSupabaseConfigured } from '../lib/supabase.ts';
import {
  createSpace,
  deleteSpace,
  getSpaceById,
  listSpaces,
  updateSpace,
} from '../repositories/spacesRepository.ts';
import { fetchRealAirQuality } from '../services/airQualityService.ts';
import { askGreenAirAssistant } from '../services/geminiService.ts';
import { validateSpaceInput } from '../../src/utils/spacesLogic.ts';
import type {
  AirQualityReading,
  RecreationalSpaceInput,
} from '../../src/types/greenair.ts';

export function createApiRouter(): Router {
  const router = Router();

  router.get('/health', (_req, res) => {
    res.json({
      ok: true,
      service: 'GreenAir AI API',
      storage: isSupabaseConfigured() ? 'supabase' : 'local',
    });
  });

  router.get('/config/public', (_req, res) => {
    const { googleMapsApiKey } = getServerConfig();
    res.json({
      googleMapsApiKey,
    });
  });

  router.get('/auth/status', async (req, res) => {
    try {
      const mode = await getAuthMode();
      const token = extractBearerToken(req);
      const authenticated = verifyAdminToken(token);
      res.json({
        mode,
        authenticated,
        storageBackend: isSupabaseConfigured() ? 'supabase' : 'local',
      });
    } catch (err) {
      res.status(500).json({
        error:
          err instanceof Error
            ? err.message
            : 'No se pudo consultar el estado de autenticación.',
      });
    }
  });

  router.post('/auth/claim', async (req, res) => {
    try {
      const password =
        typeof req.body?.password === 'string' ? req.body.password : '';
      const result = await claimInitialAdminPassword(password);
      if (!result.ok) {
        res.status(400).json({ error: result.error });
        return;
      }
      res.status(201).json({ token: result.token });
    } catch (err) {
      res.status(500).json({
        error:
          err instanceof Error
            ? err.message
            : 'Error al registrar la clave administrativa inicial.',
      });
    }
  });

  router.post('/auth/login', async (req, res) => {
    try {
      const password =
        typeof req.body?.password === 'string' ? req.body.password : '';
      const valid = await verifyAdminPassword(password);
      if (!valid) {
        res.status(401).json({ error: 'Clave de administrador incorrecta.' });
        return;
      }
      res.json({ token: issueAdminToken() });
    } catch (err) {
      res.status(500).json({
        error:
          err instanceof Error
            ? err.message
            : 'Error al verificar credenciales.',
      });
    }
  });

  router.get('/spaces', async (_req, res) => {
    try {
      const spaces = await listSpaces();
      res.json({ spaces });
    } catch (err) {
      res.status(500).json({
        error:
          err instanceof Error
            ? err.message
            : 'Error al listar espacios recreativos.',
      });
    }
  });

  router.get('/spaces/:id', async (req, res) => {
    try {
      const space = await getSpaceById(req.params.id);
      if (!space) {
        res.status(404).json({ error: 'Espacio recreativo no encontrado.' });
        return;
      }
      res.json({ space });
    } catch (err) {
      res.status(500).json({
        error:
          err instanceof Error
            ? err.message
            : 'Error al consultar el espacio recreativo.',
      });
    }
  });

  router.post('/spaces', requireAdminAuth, async (req, res) => {
    try {
      const input = parseSpacePayload(req.body);
      const validation = validateSpaceInput(input);
      if (!validation.valid) {
        res.status(400).json({
          error: 'Datos inválidos al crear el espacio.',
          fieldErrors: validation.errors,
        });
        return;
      }
      const created = await createSpace(input);
      res.status(201).json({ space: created });
    } catch (err) {
      res.status(500).json({
        error:
          err instanceof Error
            ? err.message
            : 'No se pudo crear el espacio recreativo.',
      });
    }
  });

  router.put('/spaces/:id', requireAdminAuth, async (req, res) => {
    try {
      const input = parseSpacePayload(req.body);
      const validation = validateSpaceInput(input);
      if (!validation.valid) {
        res.status(400).json({
          error: 'Datos inválidos al actualizar el espacio.',
          fieldErrors: validation.errors,
        });
        return;
      }
      const updated = await updateSpace(req.params.id, input);
      if (!updated) {
        res.status(404).json({ error: 'Espacio recreativo no encontrado.' });
        return;
      }
      res.json({ space: updated });
    } catch (err) {
      res.status(500).json({
        error:
          err instanceof Error
            ? err.message
            : 'No se pudo actualizar el espacio recreativo.',
      });
    }
  });

  router.delete('/spaces/:id', requireAdminAuth, async (req, res) => {
    try {
      const deleted = await deleteSpace(req.params.id);
      if (!deleted) {
        res.status(404).json({ error: 'Espacio recreativo no encontrado.' });
        return;
      }
      res.json({ ok: true });
    } catch (err) {
      res.status(500).json({
        error:
          err instanceof Error
            ? err.message
            : 'No se pudo eliminar el espacio recreativo.',
      });
    }
  });

  router.get('/air-quality', async (req, res) => {
    const lat = Number(req.query.lat);
    const lng = Number(req.query.lng);

    if (
      !Number.isFinite(lat) ||
      !Number.isFinite(lng) ||
      lat < -90 ||
      lat > 90 ||
      lng < -180 ||
      lng > 180
    ) {
      res.status(400).json({
        error: 'Coordenadas inválidas. Verifica latitud (-90..90) y longitud (-180..180).',
      });
      return;
    }

    try {
      const reading = await fetchRealAirQuality(lat, lng);
      res.json({ reading });
    } catch (err) {
      res.status(502).json({
        error:
          err instanceof Error
            ? err.message
            : 'No se pudo conectar con la API de calidad del aire.',
      });
    }
  });

  router.post('/assistant', async (req, res) => {
    const question =
      typeof req.body?.question === 'string' ? req.body.question.trim() : '';

    if (!question) {
      res.status(400).json({ error: 'Escribe una consulta para el asistente.' });
      return;
    }

    try {
      const spaces = await listSpaces();
      const selectedSpaceId =
        typeof req.body?.selectedSpaceId === 'string'
          ? req.body.selectedSpaceId
          : null;
      const selectedSpace =
        spaces.find((item) => item.id === selectedSpaceId) || null;
      const airQuality = (req.body?.airQuality || null) as AirQualityReading | null;
      const history = Array.isArray(req.body?.history)
        ? req.body.history
            .filter(
              (m: unknown): m is { role: 'user' | 'assistant'; content: string } =>
                Boolean(m) &&
                typeof m === 'object' &&
                ((m as { role?: string }).role === 'user' ||
                  (m as { role?: string }).role === 'assistant') &&
                typeof (m as { content?: unknown }).content === 'string'
            )
            .slice(-6)
        : [];

      const result = await askGreenAirAssistant({
        question,
        history,
        spaces,
        selectedSpace,
        airQuality,
      });

      res.json(result);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'No se pudo obtener respuesta del asistente Gemini.';
      const statusCode = message.includes('GEMINI_API_KEY') ? 503 : 502;
      res.status(statusCode).json({ error: message });
    }
  });

  return router;
}

function parseSpacePayload(body: unknown): RecreationalSpaceInput {
  const b = (body && typeof body === 'object' ? body : {}) as Record<
    string,
    unknown
  >;

  const toStringArray = (val: unknown): string[] =>
    Array.isArray(val)
      ? val
          .filter((item): item is string => typeof item === 'string')
          .map((item) => item.trim())
          .filter(Boolean)
      : [];

  return {
    name: typeof b.name === 'string' ? b.name : '',
    address: typeof b.address === 'string' ? b.address : '',
    contact: typeof b.contact === 'string' ? b.contact : '',
    latitude: Number(b.latitude),
    longitude: Number(b.longitude),
    activities: toStringArray(b.activities),
    schedule: typeof b.schedule === 'string' ? b.schedule : '',
    accessibility: toStringArray(b.accessibility),
    hasAccessibleTrails: Boolean(b.hasAccessibleTrails),
    services: toStringArray(b.services),
    description: typeof b.description === 'string' ? b.description : '',
  };
}
