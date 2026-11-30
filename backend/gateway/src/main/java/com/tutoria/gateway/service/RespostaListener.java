package com.tutoria.gateway.service;

import com.tutoria.gateway.config.RabbitConfig;
import com.tutoria.gateway.dto.RespostaMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

/** AMQP -> SSE: consome respostas.queue e repassa ao emitter do usuário dono da pergunta. */
@Component
public class RespostaListener {

    private static final Logger log = LoggerFactory.getLogger(RespostaListener.class);
    private final SseRegistry sseRegistry;

    public RespostaListener(SseRegistry sseRegistry) {
        this.sseRegistry = sseRegistry;
    }

    @RabbitListener(queues = RabbitConfig.RESPOSTAS_QUEUE)
    public void aoReceberResposta(RespostaMessage resposta) {
        log.info("Resposta recebida correlationId={} userId={} status={}",
                resposta.correlationId(), resposta.userId(), resposta.status());
        sseRegistry.enviar(resposta);
    }
}
