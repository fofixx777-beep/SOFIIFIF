import type {
  AirQualityReading,
  AuthStatusResponse,
  ChatMessage,
  RecreationalSpace,
  RecreationalSpaceInput,
} from '../types/greenair';

async function parseJsonOrThrow<T>(res: Response): Promise<T> {
  const data = (await res.json().catch(() => ({}))) as Record<
    string,
    unknown
  >;
  if (!res.ok) {
    const errMsg =
      typeof data.error === 'string'
        ? data.error
        : `Error del servidor (HTTP ${res.status}).`;
    const error = new Error(errMsg) as Error & {
      status?: number;
      fieldErrors?: Record<string, string>;
    };
    error.status = res.status;
    if (data.fieldErrors && typeof data.fieldErrors === 'object') {
      error.fieldErrors = data.fieldErrors as Record<string, string>;
    }
    throw error;
  }
  return data as T;
}

export async function fetchPublicConfig(): Promise<{
  googleMapsApiKey: string;
}> {
  const res = await fetch('/api/config/public');
  return parseJsonOrThrow(res);
}

export async function fetchAuthStatus(
  token: string | null
): Promise<AuthStatusResponse> {
  const headers: Record<string, string> = {};
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch('/api/auth/status', { headers });
  return parseJsonOrThrow(res);
}

export async function claimAdminPassword(
  password: string
): Promise<{ token: string }> {
  const res = await fetch('/api/auth/claim', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });
  return parseJsonOrThrow(res);
}

export async function loginAdmin(password: string): Promise<{ token: string }> {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });
  return parseJsonOrThrow(res);
}

export async function fetchSpaces(): Promise<RecreationalSpace[]> {
  const res = await fetch('/api/spaces');
  const data = await parseJsonOrThrow<{ spaces: RecreationalSpace[] }>(res);
  return data.spaces;
}

export async function createSpaceApi(
  input: RecreationalSpaceInput,
  token: string
): Promise<RecreationalSpace> {
  const res = await fetch('/api/spaces', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(input),
  });
  const data = await parseJsonOrThrow<{ space: RecreationalSpace }>(res);
  return data.space;
}

export async function updateSpaceApi(
  id: string,
  input: RecreationalSpaceInput,
  token: string
): Promise<RecreationalSpace> {
  const res = await fetch(`/api/spaces/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(input),
  });
  const data = await parseJsonOrThrow<{ space: RecreationalSpace }>(res);
  return data.space;
}

export async function deleteSpaceApi(id: string, token: string): Promise<void> {
  const res = await fetch(`/api/spaces/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  await parseJsonOrThrow<{ ok: boolean }>(res);
}

export async function fetchAirQualityApi(
  lat: number,
  lng: number
): Promise<AirQualityReading> {
  const params = new URLSearchParams({
    lat: String(lat),
    lng: String(lng),
  });
  const res = await fetch(`/api/air-quality?${params.toString()}`);
  const data = await parseJsonOrThrow<{ reading: AirQualityReading }>(res);
  return data.reading;
}

export async function askAssistantApi(params: {
  question: string;
  history: Pick<ChatMessage, 'role' | 'content'>[];
  selectedSpaceId: string | null;
  airQuality: AirQualityReading | null;
}): Promise<{ reply: string; model: string }> {
  const res = await fetch('/api/assistant', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  return parseJsonOrThrow(res);
}
