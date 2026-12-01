package com.tutoria.worker.listener;

import com.tutoria.worker.config.RabbitConfig;
import com.tutoria.worker.dto.PerguntaMessage;
import com.tutoria.worker.dto.RespostaMessage;
import com.tutoria.worker.service.LlmIndisponivelException;
import com.tutoria.worker.service.TutorService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.AmqpRejectAndDontRequeueException;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Component;

@Component
public class PerguntaListener {

    private static final Logger log = LoggerFactory.getLogger(PerguntaListener.class);
    private static final String MSG_ERRO =
            "Não foi possível gerar a resposta agora. Tente novamente em instantes.";

    private final TutorService tutorService;
    private final RabbitTemplate rabbitTemplate;

    public PerguntaListener(TutorService tutorService, RabbitTemplate rabbitTemplate) {
        this.tutorService = tutorService;
        this.rabbitTemplate = rabbitTemplate;
    }

    /**
     * Ack automático: a mensagem só sai da fila quando este método termina sem exceção.
     * Se o Worker cair no meio da chamada à LLM, o broker reentrega a pergunta.
     */
    @RabbitListener(queues = RabbitConfig.PERGUNTAS_QUEUE)
    public void processar(PerguntaMessage pergunta) {
        if (pergunta == null || isVazio(pergunta.correlationId())
                || isVazio(pergunta.userId()) || isVazio(pergunta.texto())) {
            // mensagem malformada: reentregar não adianta, vai direto para a DLQ
            throw new AmqpRejectAndDontRequeueException("Pergunta inválida: " + pergunta);
        }

        log.info("Pergunta recebida correlationId={} userId={}", pergunta.correlationId(), pergunta.userId());

        RespostaMessage resposta;
        try {
            String texto = tutorService.perguntar(pergunta.userId(), pergunta.texto());
            resposta = new RespostaMessage(pergunta.correlationId(), pergunta.userId(), texto, "OK");
        } catch (LlmIndisponivelException e) {
            // retries esgotados: avisa o usuário em vez de deixá-lo esperando
            log.error("LLM indisponível para correlationId={}", pergunta.correlationId(), e);
            resposta = new RespostaMessage(pergunta.correlationId(), pergunta.userId(), MSG_ERRO, "ERRO");
        }

        rabbitTemplate.convertAndSend(
                RabbitConfig.RESPOSTAS_EXCHANGE,
                RabbitConfig.RESPOSTAS_KEY_PREFIX + pergunta.userId(),
                resposta);
        log.info("Resposta publicada correlationId={} status={}", resposta.correlationId(), resposta.status());
    }

    private static boolean isVazio(String s) {
        return s == null || s.isBlank();
    }
}
