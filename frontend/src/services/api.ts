import type { LoginResponse, PerguntaResponse } from '../types/chat';

const JSON_HEADERS = { 'Content-Type': 'application/json' };

function comToken(token: string) {
  return { Authorization: `Bearer ${token}` };
}

export async function registrar(username: string, password: string): Promise<void> {
  await fetch('/api/auth/register', {
    method: 'POST',
    headers: JSON_HEADERS,
    body: JSON.stringify({ username, password }),
  });
}

/** Devolve o token, ou null se o login falhar. */
export async function login(username: string, password: string): Promise<string | null> {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: JSON_HEADERS,
    body: JSON.stringify({ username, password }),
  });

  if (!res.ok) return null;

  const data: LoginResponse = await res.json();
  return data.token;
}

export async function enviarPergunta(token: string, texto: string): Promise<PerguntaResponse> {
  const res = await fetch('/api/perguntas', {
    method: 'POST',
    headers: { ...comToken(token), ...JSON_HEADERS },
    body: JSON.stringify({ texto }),
  });

  return res.json().catch(() => ({}));
}

export function abrirStream(token: string, signal: AbortSignal): Promise<Response> {
  return fetch('/api/stream', {
    headers: { ...comToken(token), Accept: 'text/event-stream' },
    signal,
  });
}
