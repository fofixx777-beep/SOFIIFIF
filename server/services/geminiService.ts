import { GoogleGenAI } from '@google/genai';
import type {
  AirQualityReading,
  RecreationalSpace,
} from '../../src/types/greenair.ts';
import { getServerConfig } from '../config/env.ts';

interface ConversationTurn {
  role: 'user' | 'assistant';
  content: string;
}

export interface AssistantRequestContext {
  question: string;
  history?: ConversationTurn[];
  spaces: RecreationalSpace[];
  selectedSpace: RecreationalSpace | null;
  airQuality: AirQualityReading | null;
}

function buildSystemContextPrompt(ctx: AssistantRequestContext): string {
  const spacesSummary = ctx.spaces.map((s) => ({
    nombre: s.name,
    direccion: s.address,
    contacto: s.contact,
    coordenadas: { lat: s.latitude, lng: s.longitude },
    horario: s.schedule,
    actividades: s.activities,
    senderos_accesibles: s.hasAccessibleTrails,
    accesibilidad: s.accessibility,
    servicios: s.services,
    descripcion: s.description,
  }));

  const selectedContext = ctx.selectedSpace
    ? {
        nombre: ctx.selectedSpace.name,
        direccion: ctx.selectedSpace.address,
        senderos_accesibles: ctx.selectedSpace.hasAccessibleTrails,
        accesibilidad: ctx.selectedSpace.accessibility,
        actividades: ctx.selectedSpace.activities,
        horario: ctx.selectedSpace.schedule,
        servicios: ctx.selectedSpace.services,
      }
    : null;

  const airQualityContext = ctx.airQuality
    ? {
        disponible: ctx.airQuality.available,
        indice_aqi: ctx.airQuality.aqi,
        escala: ctx.airQuality.aqiScale,
        categoria: ctx.airQuality.aqiCategory,
        pm25: ctx.airQuality.pm25,
        pm10: ctx.airQuality.pm10,
        unidad: ctx.airQuality.unit,
        fecha_medicion: ctx.airQuality.measuredAt,
        zona_horaria: ctx.airQuality.timezone,
        fuente: ctx.airQuality.source,
        contaminantes: ctx.airQuality.pollutants,
        mensaje: ctx.airQuality.message || null,
      }
    : null;

  return [
    'Eres el asistente inteligente de GreenAir AI, especializado en parques urbanos, plazas, accesibilidad recreativa y calidad del aire en tiempo real.',
    'Responde siempre en español claro, preciso y útil.',
    'Basa todas tus afirmaciones sobre parques registrados, senderos accesibles, actividades, horarios y mediciones de calidad del aire EXCLUSIVAMENTE en el contexto actualizado que se adjunta a continuación.',
    'Si te preguntan qué parques registrados tienen senderos accesibles, enumera con precisión los espacios donde "senderos_accesibles" es true o "Senderos accesibles" figura en accesibilidad.',
    'Si te preguntan qué significa el indicador de calidad del aire mostrado, explica el valor numérico actual, su escala (EAQI europeo, USAQI o WAQI), la categoría de riesgo y las concentraciones de partículas (PM2.5, PM10 u otros contaminantes disponibles) con recomendaciones prácticas para actividades al aire libre. Si no hay lectura activa o no hay cobertura, indícalo con honestidad sin inventar cifras.',
    'Formato: escribe en texto plano claro usando guiones simples (- ) o listas numeradas para enumerar elementos. No uses asteriscos de Markdown (** o *) ni encabezados con #.',
    '',
    '=== CATÁLOGO ACTUALIZADO DE ESPACIOS REGISTRADOS ===',
    JSON.stringify(spacesSummary, null, 2),
    '',
    '=== ESPACIO SELECCIONADO EN EL PANEL ===',
    selectedContext ? JSON.stringify(selectedContext, null, 2) : 'Ninguno seleccionado actualmente.',
    '',
    '=== TELEMETRÍA DE CALIDAD DEL AIRE CONSULTADA ===',
    airQualityContext
      ? JSON.stringify(airQualityContext, null, 2)
      : 'Sin consulta de calidad del aire cargada aún.',
  ].join('\n');
}

function isTransientGeminiError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return (
    msg.includes('503') ||
    msg.includes('UNAVAILABLE') ||
    msg.includes('high demand') ||
    msg.includes('429') ||
    msg.includes('RESOURCE_EXHAUSTED')
  );
}

function formatGeminiErrorMessage(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('503') || raw.includes('UNAVAILABLE') || raw.includes('high demand')) {
    return 'El servicio de Gemini está experimentando alta demanda temporal. Intenta nuevamente en unos segundos.';
  }
  if (raw.includes('PERMISSION_DENIED') || raw.includes('API_KEY_INVALID')) {
    return 'La clave GEMINI_API_KEY es inválida o no tiene permisos. Verifica Settings > Secrets.';
  }
  return raw;
}

export async function askGreenAirAssistant(
  ctx: AssistantRequestContext
): Promise<{ reply: string; model: string }> {
  const { geminiApiKey, geminiModel } = getServerConfig();
  if (!geminiApiKey) {
    throw new Error(
      'Falta configurar GEMINI_API_KEY en el servidor (Settings > Secrets o archivo .env).'
    );
  }

  const ai = new GoogleGenAI({
    apiKey: geminiApiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  const historyLines = (ctx.history || [])
    .slice(-6)
    .map((turn) =>
      `${turn.role === 'user' ? 'Usuario' : 'Asistente'}: ${turn.content}`
    )
    .join('\n');

  const promptContent = historyLines
    ? `Historial reciente de conversación:\n${historyLines}\n\nPregunta actual del usuario:\n${ctx.question}`
    : ctx.question;

  const systemInstruction = buildSystemContextPrompt(ctx);

  const candidateModels = Array.from(
    new Set([
      geminiModel,
      'gemini-4-hydrogen',
      'gemini-3.1-flash-lite',
    ])
  );

  let lastError: unknown = null;
  for (const modelName of candidateModels) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const response = await ai.models.generateContent({
          model: modelName,
          contents: promptContent,
          config: {
            systemInstruction,
          },
        });

        const replyText = response.text?.trim();
        if (!replyText) {
          throw new Error('Gemini devolvió una respuesta vacía.');
        }

        return {
          reply: replyText,
          model: modelName,
        };
      } catch (err) {
        lastError = err;
        if (!isTransientGeminiError(err)) {
          throw new Error(formatGeminiErrorMessage(err));
        }
        if (attempt === 0) {
          await new Promise((resolve) => setTimeout(resolve, 650));
        }
      }
    }
  }

  throw new Error(formatGeminiErrorMessage(lastError));
}
