import { useCallback, useEffect, useRef, useState } from 'react';
import { enviarPergunta } from '../services/api';
import { textoDoPayload } from '../utils/sse';
import { carregarHistorico, salvarHistorico } from '../utils/historico';
import { useStream } from './useStream';
import type { Evento, StreamPayload } from '../types/chat';

export function useChat(token: string, username: string, onNaoAutorizado?: () => void) {
  const [inicial] = useState(() => carregarHistorico(username));

  const [eventos, setEventos] = useState<Evento[]>(inicial.eventos);
  const [pendentes, setPendentes] = useState<string[]>(inicial.pendentes);


  const idsEnviadosRef = useRef<Set<string>>(
    new Set(
      inicial.eventos
        .filter((e) => e.tipo === 'pergunta' && typeof e.id === 'string')
        .map((e) => String(e.id))
    )
  );

  useEffect(() => {
    salvarHistorico(username, { eventos, pendentes });
  }, [username, eventos, pendentes]);

  const receberPayload = useCallback((payload: StreamPayload) => {
    const { correlationId } = payload;

    if (!correlationId || !idsEnviadosRef.current.has(correlationId)) return;

    const texto = textoDoPayload(payload);
    if (!texto) return;

    setEventos((prev) =>
      prev.some((e) => e.tipo === 'resposta' && e.id === correlationId && e.texto === texto)
        ? prev
        : [...prev, { id: correlationId, tipo: 'resposta', texto }]
    );
    setPendentes((prev) => prev.filter((id) => id !== correlationId));
  }, []);

  const statusStream = useStream(token, receberPayload, onNaoAutorizado);

  const enviar = useCallback(
    async (texto: string) => {
      const { correlationId } = await enviarPergunta(token, texto);

      if (correlationId) {
        idsEnviadosRef.current.add(correlationId);
        setPendentes((prev) => [...prev, correlationId]);
      }

      setEventos((prev) => [
        ...prev,
        { id: correlationId || Date.now(), tipo: 'pergunta', texto },
      ]);
    },
    [token]
  );

  const limpar = useCallback(() => {
    idsEnviadosRef.current.clear();
    setEventos([]);
    setPendentes([]);
  }, []);

  return { eventos, pendentes, statusStream, enviar, limpar };
}
