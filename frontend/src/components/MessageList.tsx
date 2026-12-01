import { useEffect, useMemo, useRef } from 'react';
import MessageBubble from './MessageBubble';
import type { Evento } from '../types/chat';

interface MessageListProps {
  eventos: Evento[];
}

export default function MessageList({ eventos }: MessageListProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Garante que apenas mensagens válidas com texto sejam exibidas
  const mensagens = useMemo(
    () => eventos.filter((item) => item.texto.trim().length > 0),
    [eventos]
  );

  // Desce o scroll automaticamente sempre que entrar uma nova pergunta ou resposta
  useEffect(() => {
    containerRef.current?.scrollTo({
      top: containerRef.current.scrollHeight,
      behavior: 'smooth',
    });
  }, [mensagens]);

  return (
    <div ref={containerRef} className="message-list">
      {mensagens.length === 0 ? (
        <span className="message-list__vazio">Nenhuma mensagem ainda...</span>
      ) : (
        mensagens.map((item, index) => (
          <MessageBubble key={`${item.id}-${index}`} mensagem={item} />
        ))
      )}
    </div>
  );
}
