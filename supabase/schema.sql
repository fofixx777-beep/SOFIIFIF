-- GreenAir AI - Supabase PostgreSQL Schema
-- Ejecuta este script en el SQL Editor de tu proyecto Supabase.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Tabla principal de espacios recreativos, parques y plazas urbanas
CREATE TABLE IF NOT EXISTS public.recreational_spaces (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL CHECK (char_length(trim(name)) >= 2),
  address TEXT NOT NULL CHECK (char_length(trim(address)) >= 3),
  contact TEXT NOT NULL DEFAULT '',
  latitude DOUBLE PRECISION NOT NULL CHECK (latitude BETWEEN -90 AND 90),
  longitude DOUBLE PRECISION NOT NULL CHECK (longitude BETWEEN -180 AND 180),
  activities TEXT[] NOT NULL DEFAULT '{}',
  schedule TEXT NOT NULL DEFAULT '06:00 - 21:00',
  accessibility TEXT[] NOT NULL DEFAULT '{}',
  has_accessible_trails BOOLEAN NOT NULL DEFAULT FALSE,
  services TEXT[] NOT NULL DEFAULT '{}',
  description TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Índices para acelerar filtros por actividad, accesibilidad y ubicación
CREATE INDEX IF NOT EXISTS idx_recreational_spaces_accessible_trails
  ON public.recreational_spaces (has_accessible_trails);

CREATE INDEX IF NOT EXISTS idx_recreational_spaces_activities_gin
  ON public.recreational_spaces USING GIN (activities);

CREATE INDEX IF NOT EXISTS idx_recreational_spaces_accessibility_gin
  ON public.recreational_spaces USING GIN (accessibility);

-- Trigger automático para mantener updated_at actualizado
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_recreational_spaces_updated_at ON public.recreational_spaces;
CREATE TRIGGER trg_recreational_spaces_updated_at
  BEFORE UPDATE ON public.recreational_spaces
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- Tabla opcional de credencial administrativa (hash scrypt) para bootstrap seguro
CREATE TABLE IF NOT EXISTS public.admin_credentials (
  id TEXT PRIMARY KEY DEFAULT 'primary_admin',
  password_hash TEXT NOT NULL,
  salt TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- Políticas de Seguridad (Row Level Security)
-- ============================================================================
-- 1. Lectura pública permitida sobre recreational_spaces.
-- 2. Escritura (INSERT, UPDATE, DELETE) bloqueada para el rol público anon;
--    únicamente el backend autenticado con SUPABASE_SERVICE_ROLE_KEY puede mutar
--    tras validar la sesión administrativa en Express.

ALTER TABLE public.recreational_spaces ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_credentials ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Lectura publica de espacios recreativos" ON public.recreational_spaces;
CREATE POLICY "Lectura publica de espacios recreativos"
  ON public.recreational_spaces
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Bloquear escritura directa anon en espacios" ON public.recreational_spaces;
CREATE POLICY "Bloquear escritura directa anon en espacios"
  ON public.recreational_spaces
  FOR ALL
  TO anon
  USING (false)
  WITH CHECK (false);

DROP POLICY IF EXISTS "Bloquear acceso directo a credenciales admin" ON public.admin_credentials;
CREATE POLICY "Bloquear acceso directo a credenciales admin"
  ON public.admin_credentials
  FOR ALL
  TO anon, authenticated
  USING (false)
  WITH CHECK (false);
