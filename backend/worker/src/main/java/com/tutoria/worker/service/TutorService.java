package com.tutoria.worker.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.messages.UserMessage;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

/** Enriquecimento do prompt + chamada bloqueante à LLM (Spring AI) + retry. */
@Service
public class TutorService {

    private static final Logger log = LoggerFactory.getLogger(TutorService.class);

    private static final String MASCARA =
            "Levando em conta que você é um tutor acadêmico de Ciência da Computação, "
            + "responda de forma didática à seguinte pergunta: ";

    private final ChatClient chatClient;
    private final int maxTentativas;
    private final long backoffMs;

    public TutorService(ChatClient.Builder builder,
                        @Value("${worker.retry.max-attempts:3}") int maxTentativas,
                        @Value("${worker.retry.backoff-ms:2000}") long backoffMs) {
        this.chatClient = builder.build();
        this.maxTentativas = maxTentativas;
        this.backoffMs = backoffMs;
    }

    public String perguntar(String pergunta) {
        String prompt = MASCARA + pergunta;
        RuntimeException ultimaFalha = null;

        for (int tentativa = 1; tentativa <= maxTentativas; tentativa++) {
            try {
                // UserMessage direto (sem .user(String)): o texto do aluno pode conter { } de código,
                // e o .user(String) o trataria como template, falhando com "variável ausente".
                String resposta = chatClient.prompt()
                        .messages(new UserMessage(prompt))
                        .call()
                        .content();
                if (resposta == null || resposta.isBlank()) {
                    throw new IllegalStateException("A LLM devolveu resposta vazia");
                }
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
