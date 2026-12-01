import type { Evento } from '../types/chat';

interface MessageBubbleProps {
  mensagem: Evento;
}

export default function MessageBubble({ mensagem }: MessageBubbleProps) {
  const ehPergunta = mensagem.tipo === 'pergunta';

  return (
    <div className={`message ${ehPergunta ? 'message--pergunta' : 'message--resposta'}`}>
      <strong>{ehPergunta ? 'Você:' : 'Tutor:'}</strong>
      <div className="message__texto">{mensagem.texto}</div>
    </div>
  );
}
