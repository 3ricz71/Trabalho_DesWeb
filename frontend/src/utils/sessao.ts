import type { Sessao } from '../types/chat';

const CHAVE = 'tutoria:sessao';

export function carregarSessao(): Sessao | null {
  try {
    const bruto = sessionStorage.getItem(CHAVE);
    if (!bruto) return null;

    const dados = JSON.parse(bruto);
    if (typeof dados?.username === 'string' && typeof dados?.token === 'string' && dados.token) {
      return { username: dados.username, token: dados.token };
    }
    return null;
  } catch {
    return null;
  }
}

export function salvarSessao(sessao: Sessao): void {
  try {
    sessionStorage.setItem(CHAVE, JSON.stringify(sessao));
  } catch {
  }
}

export function limparSessao(): void {
  try {
    sessionStorage.removeItem(CHAVE);
  } catch {
  }
}