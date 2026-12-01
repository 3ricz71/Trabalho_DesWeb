import { useState } from 'react';
import LoginForm from './components/LoginForm';
import ChatScreen from './components/ChatScreen';
import CircuitBackground from './components/CircuitBackground';
import './styles/app.css';

interface Sessao {
  username: string;
  token: string;
}

export default function App() {
  const [sessao, setSessao] = useState<Sessao | null>(null);

  return (
    <>
      <CircuitBackground />
      {!sessao ? (
        <LoginForm onLogin={(username, token) => setSessao({ username, token })} />
      ) : (
        <ChatScreen
          username={sessao.username}
          token={sessao.token}
          onLogout={() => setSessao(null)}
        />
      )}
    </>
  );
}