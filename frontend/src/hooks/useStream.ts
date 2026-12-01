import { useEffect, useRef, useState } from 'react';
import { abrirStream } from '../services/api';
import { lerEventos } from '../utils/sse';
import type { StreamPayload } from '../types/chat';

/** Mantém a conexão SSE aberta enquanto houver token e devolve o status da conexão. */
export function useStream(token: string, onPayload: (payload: StreamPayload) => void) {
  const [status, setStatus] = useState('Desconectado');

  // Guarda o callback mais recente sem precisar reabrir o stream
  const onPayloadRef = useRef(onPayload);
  useEffect(() => {
    onPayloadRef.current = onPayload;
  }, [onPayload]);

  useEffect(() => {
    if (!token) return;

    const controller = new AbortController();

    async function conectar() {
      setStatus('Conectando...');
      try {
        const response = await abrirStream(token, controller.signal);

        if (!response.ok || !response.body) {
          setStatus(`Erro no stream (${response.status})`);
          return;
        }

        setStatus('Conectado (aguardando respostas)');
        await lerEventos(response.body, (payload) => onPayloadRef.current(payload));
      } catch (err: unknown) {
        if (err instanceof Error && err.name !== 'AbortError') {
          setStatus('Conexão perdida');
          console.error(err);
        }
      }
    }

    conectar();

    return () => controller.abort();
  }, [token]);

  return status;
}
