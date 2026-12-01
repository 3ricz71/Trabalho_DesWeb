import { useState, useEffect, useRef } from 'react';

export default function App() {
  const [username, setUsername] = useState('ana');
  const [password, setPassword] = useState('123456');
  const [token, setToken] = useState('');
  const [pergunta, setPergunta] = useState('');
  const [eventos, setEventos] = useState([]);
  const [statusStream, setStatusStream] = useState('Desconectado');
  const abortControllerRef = useRef(null);
  const idsEnviadosRef = useRef(new Set());

  // 1. Login (e registro automático se o usuário ainda não existir)
  async function handleLogin(e) {
    e.preventDefault();

    await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });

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
    idsEnviadosRef.current.clear();
    setEventos([]);
    setToken(data.token);
  }

  // 2. Abre o stream SSE assim que houver um token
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
        let buffer = '';

        const processarJson = (candidato) => {
          const limpo = candidato.replace(/^data:\s*/, '').trim();
          if (!limpo.startsWith('{') || !limpo.endsWith('}')) return false;

          try {
            const payload = JSON.parse(limpo);

            // Ignora mensagens antigas da fila ou eventos que não pertencem a perguntas desta sessão
            if (!payload.correlationId || !idsEnviadosRef.current.has(payload.correlationId)) {
              return true;
            }

            const textoResposta = String(
              payload.texto || payload.resposta || payload.erro || ''
            ).trim();

            if (textoResposta) {
              setEventos((prev) => [
                ...prev,
                {
                  id: payload.correlationId,
                  tipo: 'resposta',
                  texto: textoResposta,
                },
              ]);
            }
            return true;
          } catch {
            return false;
          }
        };

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value, { stream: true });
          buffer += chunk;

          const linhas = buffer.split(/\r?\n/);
          buffer = linhas.pop() || '';

          for (const linha of linhas) {
            const limpa = linha.trim();
            if (!limpa || limpa.startsWith(':') || /^(id|event|retry):/.test(limpa)) {
              continue;
            }
            processarJson(limpa);
          }

          // Processa caso o JSON chegue completo sem quebra de linha no final
          if (buffer.trim() && processarJson(buffer)) {
            buffer = '';
          }
        }
      } catch (err) {
        if (err.name !== 'AbortError') {
          setStatusStream('Conexão perdida');
          console.error(err);
        }
      }
    }

    conectarStream();

    return () => controller.abort();
  }, [token]);

  // 3. Envia a pergunta (recebe 202 + correlationId)
  async function handleEnviarPergunta(e) {
    e.preventDefault();
    const textoAtual = pergunta.trim();
    if (!textoAtual) return;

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
    if (respostaJson.correlationId) {
      idsEnviadosRef.current.add(respostaJson.correlationId);
    }

    setEventos((prev) => [
      ...prev,
      {
        id: respostaJson.correlationId || Date.now(),
        tipo: 'pergunta',
        texto: textoAtual,
      },
    ]);
  }

  // Garante que apenas mensagens válidas com texto sejam exibidas
  const mensagensValidas = eventos.filter(
    (item) => item && typeof item === 'object' && typeof item.texto === 'string' && item.texto.trim()
  );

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

  // Tela Principal
  return (
    <div style={{ maxWidth: 650, margin: '40px auto', fontFamily: 'sans-serif', textAlign: 'left' }}>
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

      <h3>Conversa (Tempo Real):</h3>
      <div
        style={{
          background: '#1e1e1e',
          color: '#f1f1f1',
          padding: 16,
          borderRadius: 6,
          minHeight: 200,
          lineHeight: 1.5,
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
        }}
      >
        {mensagensValidas.length === 0 ? (
          <span style={{ color: '#888' }}>Nenhuma mensagem ainda...</span>
        ) : (
          mensagensValidas.map((item, index) => (
            <div
              key={`${item.id}-${index}`}
              style={{
                background: item.tipo === 'pergunta' ? '#2b5278' : '#2a2a2a',
                padding: '12px 16px',
                borderRadius: 8,
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
              }}
            >
              <strong>{item.tipo === 'pergunta' ? 'Você:' : 'Tutor:'}</strong>
              <div style={{ marginTop: 6 }}>{item.texto}</div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}