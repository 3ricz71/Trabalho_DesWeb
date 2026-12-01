import { useState, type FormEvent } from 'react';

interface MessageFormProps {
  onEnviar: (texto: string) => Promise<void>;
}

export default function MessageForm({ onEnviar }: MessageFormProps) {
  const [pergunta, setPergunta] = useState('');

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const texto = pergunta.trim();
    if (!texto) return;

    setPergunta('');
    await onEnviar(texto);
  }

  return (
    <form className="message-form" onSubmit={handleSubmit}>
      <input
        className="message-form__input"
        value={pergunta}
        onChange={(e) => setPergunta(e.target.value)}
        placeholder="Digite sua pergunta (ex: O que é escopo?)"
      />
      <button type="submit" className="message-form__botao">
        Enviar
      </button>
    </form>
  );
}
