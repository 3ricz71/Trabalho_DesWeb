import { useEffect, useRef, useState } from 'react';
import { abrirStream } from '../services/api';
import { lerEventos } from '../utils/sse';
import type { StreamPayload } from '../types/chat';

export function useStream(
  token: string,
  onPayload: (payload: StreamPayload) => void,
  onNaoAutorizado?: () => void
) {
  const [status, setStatus] = useState('Desconectado');

  const onPayloadRef = useRef(onPayload);
  const onNaoAutorizadoRef = useRef(onNaoAutorizado);
  useEffect(() => {
    onPayloadRef.current = onPayload;
    onNaoAutorizadoRef.current = onNaoAutorizado;
  }, [onPayload, onNaoAutorizado]);

  useEffect(() => {
    if (!token) return;

    const controller = new AbortController();

    async function conectar() {
      setStatus('Conectando...');
      try {
        const response = await abrirStream(token, controller.signal);

        if (response.status === 401 || response.status === 403) {
          setStatus('Sessão expirada');
          onNaoAutorizadoRef.current?.();
          return;
        }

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
