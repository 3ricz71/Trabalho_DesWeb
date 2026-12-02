import type { StreamPayload } from '../types/chat';

export function parsearPayload(candidato: string): StreamPayload | null {
  const limpo = candidato.replace(/^data:\s*/, '').trim();
  if (!limpo.startsWith('{') || !limpo.endsWith('}')) return null;

  try {
    return JSON.parse(limpo) as StreamPayload;
  } catch {
    return null;
  }
}

export function textoDoPayload(payload: StreamPayload): string {
  return String(payload.texto || payload.resposta || payload.erro || '').trim();
}

export async function lerEventos(
  body: ReadableStream<Uint8Array>,
  onPayload: (payload: StreamPayload) => void
): Promise<void> {
  const reader = body.getReader();
  const decoder = new TextDecoder('utf-8');
  let buffer = '';

  const processar = (candidato: string): boolean => {
    const payload = parsearPayload(candidato);
    if (!payload) return false;
    onPayload(payload);
    return true;
  };

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });

    const linhas = buffer.split(/\r?\n/);
    buffer = linhas.pop() || '';

    for (const linha of linhas) {
      const limpa = linha.trim();
      if (!limpa || limpa.startsWith(':') || /^(id|event|retry):/.test(limpa)) {
        continue;
      }
      processar(limpa);
    }

    if (buffer.trim() && processar(buffer)) {
      buffer = '';
    }
  }
}
