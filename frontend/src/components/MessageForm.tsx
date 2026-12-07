import { useEffect, useRef, useState, type FormEvent } from 'react';

interface MessageFormProps {
  onEnviar: (texto: string) => Promise<boolean>;
}

export default function MessageForm({ onEnviar }: MessageFormProps) {
  const [pergunta, setPergunta] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const texto = pergunta.trim();
    if (!texto) return;

    setPergunta('');
    inputRef.current?.focus();
    const enviou = await onEnviar(texto);

    if (!enviou) {
      setPergunta((atual) => atual || texto);
    }
  }

  return (
    <form className="message-form" onSubmit={handleSubmit}>
      <input
        ref={inputRef}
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
