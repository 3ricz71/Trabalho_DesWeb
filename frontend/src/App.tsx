import { useState } from 'react';
import LoginForm from './components/LoginForm';
import ChatScreen from './components/ChatScreen';
import CircuitBackground from './components/CircuitBackground';
import { carregarSessao, limparSessao, salvarSessao } from './utils/sessao';
import type { Sessao } from './types/chat';
import './styles/app.css';

export default function App() {
  const [sessao, setSessao] = useState<Sessao | null>(() => carregarSessao());

  function entrar(username: string, token: string) {
    const nova = { username, token };
    salvarSessao(nova);
    setSessao(nova);
  }

  function sair() {
    limparSessao();
    setSessao(null);
  }

  return (
    <>
      <CircuitBackground />
      {!sessao ? (
        <LoginForm onLogin={entrar} />
      ) : (
        <ChatScreen username={sessao.username} token={sessao.token} onLogout={sair} />
      )}
    </>
  );
}
