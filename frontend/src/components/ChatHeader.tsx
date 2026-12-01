interface ChatHeaderProps {
  username: string;
  statusStream: string;
}

export default function ChatHeader({ username, statusStream }: ChatHeaderProps) {
  return (
    <header className="chat-header">
      <h2 className="chat-header__titulo">Olá, {username}!</h2>
      <small>
        Stream: <strong>{statusStream}</strong>
      </small>
    </header>
  );
}
