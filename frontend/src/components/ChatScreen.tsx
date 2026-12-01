import { useChat } from '../hooks/useChat';
import MessageList from './MessageList';
import MessageForm from './MessageForm';

interface ChatScreenProps {
  username: string;
  token: string;
  onLogout: () => void;
}

export default function ChatScreen({ username, token, onLogout }: ChatScreenProps) {
  const { eventos, statusStream, enviar } = useChat(token);

  return (
    <div className="chat">
      <button type="button" className="chat__logout" onClick={onLogout}>
        Sair
      </button>

      <header className="chat__header">
        <h2>Olá, {username}!</h2>
        <small>
          Stream: <strong>{statusStream}</strong>
        </small>
      </header>

      <MessageList eventos={eventos} />
      <MessageForm onEnviar={enviar} />
    </div>
  );
}