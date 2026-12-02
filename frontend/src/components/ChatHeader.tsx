interface ChatHeaderProps {
  username: string;
  statusStream: string;
  onLimpar?: () => void;
  limparDesabilitado?: boolean;
}

export default function ChatHeader({
  username,
  statusStream,
  onLimpar,
  limparDesabilitado = false,
}: ChatHeaderProps) {
  return (
    <header className="chat-header">
      <div>
        <h2 className="chat-header__titulo">Olá, {username}!</h2>
        <small>
          Stream: <strong>{statusStream}</strong>
        </small>
      </div>

      {onLimpar && (
        <button
          type="button"
          className="chat-header__limpar"
          onClick={onLimpar}
          disabled={limparDesabilitado}
        >
          Limpar histórico
        </button>
      )}
    </header>
  );
}
