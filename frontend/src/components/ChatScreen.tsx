import { useChat } from '../hooks/useChat';
import ChatHeader from './ChatHeader';
import MessageList from './MessageList';
import MessageForm from './MessageForm';

interface ChatScreenProps {
  username: string;
  token: string;
  onLogout: () => void;
}

export default function ChatScreen({ username, token, onLogout }: ChatScreenProps) {
  const { eventos, pendentes, statusStream, enviar, limpar } = useChat(token, username, onLogout);

  function handleLimpar() {
    if (window.confirm('Apagar todo o histórico de mensagens? Essa ação não pode ser desfeita.')) {
      limpar();
    }
  }

  return (
    <div className="chat">
      <button type="button" className="chat__logout" onClick={onLogout}>
        Sair
      </button>

      <ChatHeader
        username={username}
        statusStream={statusStream}
        onLimpar={handleLimpar}
        limparDesabilitado={eventos.length === 0}
      />

      <MessageList eventos={eventos} pendentes={pendentes} />
      <MessageForm onEnviar={enviar} />
    </div>
  );
}
