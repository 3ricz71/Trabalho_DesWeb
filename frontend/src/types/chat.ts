export interface Evento {
  id: string | number;
  tipo: 'pergunta' | 'resposta';
  texto: string;
}

export interface LoginResponse {
  token: string;
}

export interface PerguntaResponse {
  correlationId?: string;
}

export interface StreamPayload {
  correlationId?: string;
  texto?: string;
  resposta?: string;
  erro?: string;
}
