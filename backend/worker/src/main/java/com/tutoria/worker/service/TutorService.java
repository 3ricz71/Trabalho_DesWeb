package com.tutoria.worker.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.memory.ChatMemory;
import org.springframework.ai.chat.messages.AssistantMessage;
import org.springframework.ai.chat.messages.Message;
import org.springframework.ai.chat.messages.UserMessage;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

/** Enriquecimento do prompt + histórico da conversa + chamada bloqueante à LLM (Spring AI) + retry. */
@Service
public class TutorService {

    private static final Logger log = LoggerFactory.getLogger(TutorService.class);

    private static final String MASCARA =
            "Levando em conta que você é um tutor acadêmico de Ciência da Computação, "
            + "responda de forma didática à seguinte pergunta: ";

    private final ChatClient chatClient;
    private final ChatMemory chatMemory;
    private final int maxTentativas;
    private final long backoffMs;

    public TutorService(ChatClient.Builder builder,
                        ChatMemory chatMemory,
                        @Value("${worker.retry.max-attempts:3}") int maxTentativas,
                        @Value("${worker.retry.backoff-ms:2000}") long backoffMs) {
        this.chatClient = builder.build();
        this.chatMemory = chatMemory;
        this.maxTentativas = maxTentativas;
        this.backoffMs = backoffMs;
    }

    /** O contexto é identificado pelo userId: cada usuário tem a sua própria conversa. */
    public String perguntar(String userId, String pergunta) {
        UserMessage novaPergunta = new UserMessage(MASCARA + pergunta);

        // histórico anterior + pergunta atual
        List<Message> mensagens = new ArrayList<>(chatMemory.get(userId));
        mensagens.add(novaPergunta);

        RuntimeException ultimaFalha = null;
        for (int tentativa = 1; tentativa <= maxTentativas; tentativa++) {
            try {
                // .messages(...) em vez de .user(String): o texto do aluno pode ter { } de código
                // e o .user(String) o trataria como template.
                String resposta = chatClient.prompt()
                        .messages(mensagens)
                        .call()
                        .content();
                if (resposta == null || resposta.isBlank()) {
                    throw new IllegalStateException("A LLM devolveu resposta vazia");
                }
                // Só grava no histórico quando deu certo: falhas e retries não deixam
                // perguntas duplicadas ou "sem resposta" na memória.
                chatMemory.add(userId, List.of(novaPergunta, new AssistantMessage(resposta)));
                return resposta;
            } catch (RuntimeException e) {
                ultimaFalha = e;
                log.warn("Falha na LLM (tentativa {}/{}): {}", tentativa, maxTentativas, e.toString());
                if (tentativa < maxTentativas) {
                    dormir(backoffMs * tentativa);
                }
            }
        }
        throw new LlmIndisponivelException("LLM indisponível após " + maxTentativas + " tentativas", ultimaFalha);
    }

    private void dormir(long ms) {
        try {
            Thread.sleep(ms);
        } catch (InterruptedException ie) {
            Thread.currentThread().interrupt();
            throw new LlmIndisponivelException("Interrompido durante o retry", ie);
        }
    }
}
