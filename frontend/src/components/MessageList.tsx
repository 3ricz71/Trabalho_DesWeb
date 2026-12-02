import { Fragment, useEffect, useMemo, useRef } from 'react';
import MessageBubble from './MessageBubble';
import type { Evento } from '../types/chat';

interface MessageListProps {
  eventos: Evento[];
  pendentes: string[];
}

export default function MessageList({ eventos, pendentes }: MessageListProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  const mensagens = useMemo(
    () => eventos.filter((item) => item.texto.trim().length > 0),
    [eventos]
  );

  const totalPerguntas = useMemo(
    () => mensagens.filter((item) => item.tipo === 'pergunta').length,
    [mensagens]
  );

  useEffect(() => {
    containerRef.current?.scrollTo({
      top: containerRef.current.scrollHeight,
      behavior: 'smooth',
    });
  }, [totalPerguntas]);

  return (
    <div ref={containerRef} className="message-list">
      {mensagens.length === 0 ? (
        <span className="message-list__vazio">Nenhuma mensagem ainda...</span>
      ) : (
        mensagens.map((item, index) => (
          <Fragment key={`${item.id}-${index}`}>
            <MessageBubble mensagem={item} />
            {item.tipo === 'pergunta' && pendentes.includes(String(item.id)) && (
              <div className="message message--aguardando" role="status">
                Aguardando resposta do tutor...
              </div>
            )}
          </Fragment>
        ))
      )}
    </div>
  );
}
