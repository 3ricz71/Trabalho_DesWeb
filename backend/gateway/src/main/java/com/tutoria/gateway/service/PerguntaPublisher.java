package com.tutoria.gateway.service;

import com.tutoria.gateway.config.RabbitConfig;
import com.tutoria.gateway.dto.PerguntaMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.AmqpException;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class PerguntaPublisher {

    private static final Logger log = LoggerFactory.getLogger(PerguntaPublisher.class);
    private final RabbitTemplate rabbitTemplate;

    public PerguntaPublisher(RabbitTemplate rabbitTemplate) {
        this.rabbitTemplate = rabbitTemplate;
    }

    /** Mensagens do conversor JSON saem como PERSISTENT por padrão (sobrevivem a reinício do broker). */
    public void publicar(PerguntaMessage msg) {
        try {
            rabbitTemplate.convertAndSend(RabbitConfig.PERGUNTAS_EXCHANGE, RabbitConfig.PERGUNTAS_KEY, msg);
            log.info("Pergunta publicada correlationId={} userId={}", msg.correlationId(), msg.userId());
        } catch (AmqpException e) {
            log.error("Falha ao publicar no RabbitMQ", e);
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                    "Serviço de mensageria indisponível. Tente novamente.");
        }
    }
}
