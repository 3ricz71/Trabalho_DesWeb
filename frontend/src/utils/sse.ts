import type { StreamPayload } from '../types/chat';

/** Converte uma linha do stream ("data: {...}" ou "{...}") em objeto. Devolve null se não for JSON válido. */
export function parsearPayload(candidato: string): StreamPayload | null {
  const limpo = candidato.replace(/^data:\s*/, '').trim();
  if (!limpo.startsWith('{') || !limpo.endsWith('}')) return null;

  try {
    return JSON.parse(limpo) as StreamPayload;
  } catch {
    return null;
  }
}

/** Texto que deve ser exibido para o payload (resposta, texto ou erro). */
export function textoDoPayload(payload: StreamPayload): string {
  return String(payload.texto || payload.resposta || payload.erro || '').trim();
}

/** Lê o corpo da resposta SSE e chama onPayload para cada JSON recebido. */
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

    // Processa caso o JSON chegue completo sem quebra de linha no final
    if (buffer.trim() && processar(buffer)) {
      buffer = '';
    }
  }
}
