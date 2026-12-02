import type { Evento } from '../types/chat';

export interface Historico {
  eventos: Evento[];
  pendentes: string[];
}

const MAX_EVENTOS = 200;

const chave = (username: string) => `tutoria:historico:${username}`;

function eventoValido(item: unknown): item is Evento {
  const e = item as Evento;
  return (
    !!e &&
    typeof e.texto === 'string' &&
    (e.tipo === 'pergunta' || e.tipo === 'resposta') &&
    (typeof e.id === 'string' || typeof e.id === 'number')
  );
}

export function carregarHistorico(username: string): Historico {
  try {
    const bruto = localStorage.getItem(chave(username));
    if (!bruto) return { eventos: [], pendentes: [] };

    const dados = JSON.parse(bruto);
    return {
      eventos: Array.isArray(dados.eventos) ? dados.eventos.filter(eventoValido) : [],
      pendentes: Array.isArray(dados.pendentes)
        ? dados.pendentes.filter((id: unknown) => typeof id === 'string')
        : [],
    };
  } catch {
    return { eventos: [], pendentes: [] };
  }
}

export function salvarHistorico(username: string, historico: Historico): void {
  try {
    localStorage.setItem(
      chave(username),
      JSON.stringify({
        eventos: historico.eventos.slice(-MAX_EVENTOS),
        pendentes: historico.pendentes,
      })
    );
  } catch {
  }
}
