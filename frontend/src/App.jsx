import { useState, useEffect, useRef } from 'react';

export default function App() {
  const [username, setUsername] = useState('ana');
  const [password, setPassword] = useState('123456');
  const [token, setToken] = useState('');
  const [pergunta, setPergunta] = useState('');
  const [eventos, setEventos] = useState([]);
  const [statusStream, setStatusStream] = useState('Desconectado');
  const abortControllerRef = useRef(null);

  // 1. Login (e registro automático se o usuário ainda não existir)
  async function handleLogin(e) {
    e.preventDefault();
    
    // Tenta registrar (ignora erro caso 'ana' já exista)
    await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });

    // Faz o login para pegar o JWT
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });

    if (!res.ok) {
      alert('Falha no login!');
      return;
    }

    const data = await res.json();
    setToken(data.token);
  }

  // 2. Equivalente ao Terminal A: abre o stream SSE assim que houver um token
  useEffect(() => {
    if (!token) return;

    const controller = new AbortController();
    abortControllerRef.current = controller;

    async function conectarStream() {
      setStatusStream('Conectando...');
      try {
        const response = await fetch('/api/stream', {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: 'text/event-stream',
          },
          signal: controller.signal,
        });

        if (!response.ok) {
          setStatusStream(`Erro no stream (${response.status})`);
          return;
        }

        setStatusStream('Conectado (aguardando respostas)');
        const reader = response.body.getReader();
        const decoder = new TextDecoder('utf-8');

        // Loop infinito lendo os pedaços que chegam do gateway
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value, { stream: true });
          // Separa as linhas do formato SSE (ex: "data: {...}")
          const linhas = chunk
            .split('\n')
            .filter((linha) => linha.trim() !== '');

          setEventos((prev) => [...prev, ...linhas]);
        }
      } catch (err) {
        if (err.name !== 'AbortError') {
          setStatusStream('Conexão perdida');
          console.error(err);
        }
      }
    }

    conectarStream();

    // Fecha a conexão se o componente desmontar ou o usuário sair
    return () => controller.abort();
  }, [token]);

  // 3. Equivalente ao Terminal B: envia a pergunta (recebe 202 + correlationId)
  async function handleEnviarPergunta(e) {
    e.preventDefault();
    if (!pergunta.trim()) return;

    const textoAtual = pergunta;
    setPergunta('');

    const res = await fetch('/api/perguntas', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ texto: textoAtual }),
    });

    const respostaJson = await res.json().catch(() => ({}));
    setEventos((prev) => [
      ...prev,
      `[ENVIADO - HTTP ${res.status}] "${textoAtual}" -> correlationId: ${respostaJson.correlationId || 'N/A'}`,
    ]);
  }

  // Tela de Login
  if (!token) {
    return (
      <div style={{ maxWidth: 400, margin: '40px auto', fontFamily: 'sans-serif' }}>
        <h2>Entrar no Sistema</h2>
        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Usuário"
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Senha"
          />
          <button type="submit">Registrar / Entrar</button>
        </form>
      </div>
    );
  }

  // Tela Principal (Perguntas + Stream)
  return (
    <div style={{ maxWidth: 650, margin: '40px auto', fontFamily: 'sans-serif' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>Perguntas Assíncronas</h2>
        <small>Stream: <strong>{statusStream}</strong></small>
      </div>

      <form onSubmit={handleEnviarPergunta} style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
        <input
          style={{ flex: 1, padding: 8 }}
          value={pergunta}
          onChange={(e) => setPergunta(e.target.value)}
          placeholder="Digite sua pergunta (ex: O que é escopo?)"
        />
        <button type="submit" style={{ padding: '8px 16px' }}>Enviar</button>
      </form>

      <h3>Respostas do Stream (Tempo Real):</h3>
      <div
        style={{
          background: '#1e1e1e',
          color: '#00ff88',
          padding: 16,
          borderRadius: 6,
          minHeight: 200,
          fontFamily: 'monospace',
          whiteSpace: 'pre-wrap',
        }}
      >
        {eventos.length === 0 ? 'Nenhum evento recebido ainda...' : eventos.join('\n')}
      </div>
    </div>
  );
}