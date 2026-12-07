import { useState, type FormEvent } from 'react';
import { login, registrar } from '../services/api';

interface LoginFormProps {
  onLogin: (username: string, token: string) => void;
}

export default function LoginForm({ onLogin }: LoginFormProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    await registrar(username, password);
    const token = await login(username, password);

    if (!token) {
      alert('Falha no login!');
      return;
    }

    onLogin(username, token);
  }

  return (
    <div className="login">
      <h1 className="login__title">Tutoria Assíncrona</h1>
      <p className="login__subtitle">Entrar no Sistema</p>

      <form className="login__form" onSubmit={handleSubmit}>
        <input
          className="login__input"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Usuário"
          autoComplete="username"
          required
        />

        <div className="login__password-wrapper">
          <input
            className="login__input login__input--password"
            type={mostrarSenha ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Senha: mínimo 6 caracteres"
            autoComplete="current-password"
            required
          />
          <button
            type="button"
            className="login__toggle-password"
            onClick={() => setMostrarSenha((prev) => !prev)}
            aria-label={mostrarSenha ? 'Ocultar senha' : 'Visualizar senha'}
            title={mostrarSenha ? 'Ocultar senha' : 'Visualizar senha'}
          >
            {mostrarSenha ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                <line x1="1" y1="1" x2="23" y2="23" />
              </svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            )}
          </button>
        </div>

        <button className="login__button" type="submit">
          Registrar / Entrar
        </button>
      </form>
    </div>
  );
}