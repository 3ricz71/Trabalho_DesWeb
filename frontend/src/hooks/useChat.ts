import { useEffect, useRef, useState } from 'react';
import { enviarPergunta, ErroHttp } from '../services/api';
import { textoDoPayload } from '../utils/sse';
import { carregarHistorico, salvarHistorico } from '../utils/historico';
import { useStream } from './useStream';
import type { Evento, StreamPayload } from '../types/chat';

export function useChat(token: string, username: string, onNaoAutorizado?: () => void) {
  const [inicial] = useState(() => carregarHistorico(username));

  const [eventos, setEventos] = useState<Evento[]>(inicial.eventos);
  const [pendentes, setPendentes] = useState<string[]>(inicial.pendentes);
  const [erroEnvio, setErroEnvio] = useState<string | null>(null);

  const idsEnviadosRef = useRef<Set<string>>(
    new Set(
      inicial.eventos
        .filter((e) => e.tipo === 'pergunta' && typeof e.id === 'string')
        .map((e) => String(e.id))
    )
  );

  const enviandoRef = useRef(0);

  const orfasRef = useRef<StreamPayload[]>([]);

  useEffect(() => {
    salvarHistorico(username, { eventos, pendentes });
  }, [username, eventos, pendentes]);

  function aplicarResposta(payload: StreamPayload) {
    const { correlationId } = payload;
    if (!correlationId) return;

    const texto = textoDoPayload(payload);
    if (!texto) return;

    setEventos((prev) =>
      prev.some((e) => e.tipo === 'resposta' && e.id === correlationId && e.texto === texto)
        ? prev
        : [...prev, { id: correlationId, tipo: 'resposta', texto }]
    );
    setPendentes((prev) => prev.filter((id) => id !== correlationId));
  }

  function receberPayload(payload: StreamPayload) {
    const { correlationId } = payload;
    if (!correlationId) return;

    if (idsEnviadosRef.current.has(correlationId)) {
      aplicarResposta(payload);
      return;
    }

    if (enviandoRef.current > 0) {
      orfasRef.current.push(payload);
    }
  }

  const statusStream = useStream(token, receberPayload, onNaoAutorizado);

  async function enviar(texto: string): Promise<boolean> {
    setErroEnvio(null);
    enviandoRef.current += 1;

    try {
      const { correlationId } = await enviarPergunta(token, texto);

      if (correlationId) {
        idsEnviadosRef.current.add(correlationId);
        setPendentes((prev) => [...prev, correlationId]);
      }

      setEventos((prev) => [
        ...prev,
        { id: correlationId || Date.now(), tipo: 'pergunta', texto },
      ]);

      if (correlationId) {
        const minhas = orfasRef.current.filter((p) => p.correlationId === correlationId);
        orfasRef.current = orfasRef.current.filter((p) => p.correlationId !== correlationId);
        minhas.forEach(aplicarResposta);
      }

      return true;
    } catch (err) {
      console.error(err);

      if (err instanceof ErroHttp && (err.status === 401 || err.status === 403)) {
        onNaoAutorizado?.();
      } else {
        setErroEnvio('Não foi possível enviar a pergunta. Tente novamente.');
      }
      return false;
    } finally {
      enviandoRef.current -= 1;
      if (enviandoRef.current === 0) {
        orfasRef.current = [];
      }
    }
  }

  function limpar() {
    idsEnviadosRef.current.clear();
    orfasRef.current = [];
    setEventos([]);
    setPendentes([]);
    setErroEnvio(null);
  }

  return { eventos, pendentes, statusStream, erroEnvio, enviar, limpar };
}