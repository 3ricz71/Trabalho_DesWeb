package com.tutoria.worker.config;

import org.springframework.ai.chat.memory.ChatMemory;
import org.springframework.ai.chat.memory.MessageWindowChatMemory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class ChatMemoryConfig {

    /**
     * Memória em RAM, em janela deslizante: guarda só as últimas N mensagens de cada conversa
     * (pergunta + resposta contam como 2). Limita o custo em tokens e o tamanho do prompt.
     */
    @Bean
    ChatMemory chatMemory(@Value("${worker.memory.max-messages:10}") int maxMessages) {
        return MessageWindowChatMemory.builder().maxMessages(maxMessages).build();
    }
}
