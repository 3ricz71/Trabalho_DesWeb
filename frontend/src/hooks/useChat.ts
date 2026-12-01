import { useCallback, useRef, useState } from 'react';
import { enviarPergunta } from '../services/api';
import { textoDoPayload } from '../utils/sse';
import { useStream } from './useStream';
import type { Evento, StreamPayload } from '../types/chat';

/** Estado do chat: lista de mensagens, envio de perguntas e recebimento das respostas via stream. */
export function useChat(token: string) {
  const [eventos, setEventos] = useState<Evento[]>([]);
  const idsEnviadosRef = useRef<Set<string>>(new Set());

  const receberPayload = useCallback((payload: StreamPayload) => {
    const { correlationId } = payload;

    // Ignora mensagens antigas da fila ou eventos que não pertencem a perguntas desta sessão
    if (!correlationId || !idsEnviadosRef.current.has(correlationId)) return;

    const texto = textoDoPayload(payload);
    if (!texto) return;

    setEventos((prev) => [...prev, { id: correlationId, tipo: 'resposta', texto }]);
  }, []);

  const statusStream = useStream(token, receberPayload);

  // Envia a pergunta (recebe 202 + correlationId)
  const enviar = useCallback(
    async (texto: string) => {
      const { correlationId } = await enviarPergunta(token, texto);

      if (correlationId) {
        idsEnviadosRef.current.add(correlationId);
      }

      setEventos((prev) => [
        ...prev,
        { id: correlationId || Date.now(), tipo: 'pergunta', texto },
      ]);
    },
    [token]
  );

  return { eventos, statusStream, enviar };
}
