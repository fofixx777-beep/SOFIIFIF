import dotenv from 'dotenv';
import crypto from 'node:crypto';

dotenv.config();

const fallbackSessionSecret = crypto.randomBytes(32).toString('hex');

export function getServerConfig() {
  return {
    port: Number(process.env.PORT) || 3000,
    nodeEnv: process.env.NODE_ENV || 'development',
    geminiApiKey: (process.env.GEMINI_API_KEY || '').trim(),
    geminiModel: (process.env.GEMINI_MODEL || '').trim() || 'gemini-4-hydrogen',
    googleMapsApiKey: (
      process.env.VITE_GOOGLE_MAPS_API_KEY ||
      process.env.GOOGLE_MAPS_API_KEY ||
      ''
    ).trim(),
    supabaseUrl: (process.env.SUPABASE_URL || '').trim(),
    supabaseServiceRoleKey: (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim(),
    adminAccessKey: (process.env.ADMIN_ACCESS_KEY || '').trim(),
    sessionSecret: (process.env.SESSION_SECRET || '').trim() || fallbackSessionSecret,
    waqiApiToken: (process.env.WAQI_API_TOKEN || '').trim(),
  };
}
