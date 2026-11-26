import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import type { NextFunction, Request, Response } from 'express';
import { getServerConfig } from '../config/env.ts';
import { getSupabaseAdminClient } from './supabase.ts';

interface StoredAdminCredential {
  passwordHash: string;
  salt: string;
  createdAt: string;
}

const DATA_DIR = path.resolve(process.cwd(), 'server', 'data');
const ADMIN_FILE = path.join(DATA_DIR, 'admin.json');
const TOKEN_TTL_MS = 12 * 60 * 60 * 1000;

function hashPassword(password: string, saltHex: string): string {
  return crypto.scryptSync(password, saltHex, 64).toString('hex');
}

function timingSafeMatchString(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) {
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

async function readClaimedCredential(): Promise<StoredAdminCredential | null> {
  const supabase = getSupabaseAdminClient();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('admin_credentials')
        .select('password_hash, salt, created_at')
        .eq('id', 'primary_admin')
        .maybeSingle();

      if (!error && data && data.password_hash && data.salt) {
        return {
          passwordHash: data.password_hash as string,
          salt: data.salt as string,
          createdAt: (data.created_at as string) || new Date().toISOString(),
        };
      }
    } catch {
      // Fallback to local file check if table isn't created yet
    }
  }

  try {
    const raw = await fs.readFile(ADMIN_FILE, 'utf8');
    const parsed = JSON.parse(raw) as StoredAdminCredential;
    if (parsed.passwordHash && parsed.salt) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

async function saveClaimedCredential(
  cred: StoredAdminCredential
): Promise<void> {
  const supabase = getSupabaseAdminClient();
  if (supabase) {
    const { error } = await supabase.from('admin_credentials').insert({
      id: 'primary_admin',
      password_hash: cred.passwordHash,
      salt: cred.salt,
    });
    if (!error) {
      return;
    }
  }

  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(ADMIN_FILE, JSON.stringify(cred, null, 2), 'utf8');
}

export async function getAuthMode(): Promise<'env' | 'claimed' | 'unclaimed'> {
  const { adminAccessKey } = getServerConfig();
  if (adminAccessKey) {
    return 'env';
  }
  const existing = await readClaimedCredential();
  return existing ? 'claimed' : 'unclaimed';
}

export function issueAdminToken(): string {
  const { sessionSecret } = getServerConfig();
  const payload = {
    role: 'admin',
    iat: Date.now(),
    exp: Date.now() + TOKEN_TTL_MS,
    jti: crypto.randomBytes(8).toString('hex'),
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString(
    'base64url'
  );
  const sig = crypto
    .createHmac('sha256', sessionSecret)
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifyAdminToken(token: string): boolean {
  if (!token || !token.includes('.')) {
    return false;
  }
  const parts = token.split('.');
  if (parts.length !== 2) {
    return false;
  }
  const [encoded, providedSig] = parts;
  const { sessionSecret } = getServerConfig();
  const expectedSig = crypto
    .createHmac('sha256', sessionSecret)
    .update(encoded)
    .digest('base64url');

  if (!timingSafeMatchString(providedSig, expectedSig)) {
    return false;
  }

  try {
    const decoded = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf8')
    ) as { role?: string; exp?: number };
    return (
      decoded.role === 'admin' &&
      typeof decoded.exp === 'number' &&
      decoded.exp > Date.now()
    );
  } catch {
    return false;
  }
}

export async function verifyAdminPassword(password: string): Promise<boolean> {
  const { adminAccessKey } = getServerConfig();
  if (adminAccessKey) {
    return timingSafeMatchString(password, adminAccessKey);
  }
  const claimed = await readClaimedCredential();
  if (!claimed) {
    return false;
  }
  const computed = hashPassword(password, claimed.salt);
  return timingSafeMatchString(computed, claimed.passwordHash);
}

export async function claimInitialAdminPassword(
  password: string
): Promise<{ ok: true; token: string } | { ok: false; error: string }> {
  const mode = await getAuthMode();
  if (mode !== 'unclaimed') {
    return {
      ok: false,
      error: 'La clave administrativa ya fue configurada previamente.',
    };
  }
  if (!password || password.trim().length < 6) {
    return {
      ok: false,
      error: 'La contraseña debe tener al menos 6 caracteres.',
    };
  }

  const salt = crypto.randomBytes(16).toString('hex');
  const passwordHash = hashPassword(password, salt);
  await saveClaimedCredential({
    passwordHash,
    salt,
    createdAt: new Date().toISOString(),
  });

  return { ok: true, token: issueAdminToken() };
}

export function extractBearerToken(req: Request): string {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return '';
  }
  return authHeader.slice('Bearer '.length).trim();
}

export function requireAdminAuth(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const token = extractBearerToken(req);
  if (!verifyAdminToken(token)) {
    res.status(401).json({
      error:
        'Se requiere autorización de administrador para crear, editar o eliminar espacios.',
    });
    return;
  }
  next();
}
