package com.tutoria.gateway.service;

import com.tutoria.gateway.dto.RespostaMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.MediaType;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.IOException;
import java.util.Deque;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentLinkedDeque;
import java.util.concurrent.CopyOnWriteArrayList;

/**
 * Guarda os SseEmitters ativos por userId (um usuário pode ter várias abas abertas).
 * Se a resposta chegar quando o usuário não tem stream aberto (ex.: reconexão),
 * ela fica em um buffer curto e é entregue assim que ele reconectar.
 */
@Component
public class SseRegistry {

    private static final Logger log = LoggerFactory.getLogger(SseRegistry.class);
    private static final long TIMEOUT_MS = 30 * 60 * 1000L; // o cliente reconecta ao expirar
    private static final int MAX_PENDENTES = 50;

    private final Map<String, List<SseEmitter>> emitters = new ConcurrentHashMap<>();
    private final Map<String, Deque<RespostaMessage>> pendentes = new ConcurrentHashMap<>();

    public SseEmitter registrar(String userId) {
        SseEmitter emitter = new SseEmitter(TIMEOUT_MS);
        emitters.computeIfAbsent(userId, k -> new CopyOnWriteArrayList<>()).add(emitter);

        Runnable limpar = () -> remover(userId, emitter);
        emitter.onCompletion(limpar);
        emitter.onTimeout(limpar);
        emitter.onError(e -> limpar.run());

        try {
            emitter.send(SseEmitter.event().name("conectado").data("ok"));
            entregarPendentes(userId, emitter);
        } catch (IOException e) {
            limpar.run();
        }
        log.info("SSE aberto userId={} (conexões do usuário: {})", userId, emitters.get(userId).size());
        return emitter;
    }

    public void enviar(RespostaMessage resposta) {
        String userId = resposta.userId();
        List<SseEmitter> lista = emitters.get(userId);
        boolean entregue = false;

        if (lista != null) {
            for (SseEmitter emitter : lista) {
                if (enviarPara(emitter, userId, resposta)) {
                    entregue = true;
                }
            }
        }
        if (!entregue) {
            Deque<RespostaMessage> fila = pendentes.computeIfAbsent(userId, k -> new ConcurrentLinkedDeque<>());
            fila.addLast(resposta);
            while (fila.size() > MAX_PENDENTES) {
                fila.pollFirst();
            }
            log.info("Usuário {} sem stream aberto; resposta {} guardada", userId, resposta.correlationId());
        }
    }

    private void entregarPendentes(String userId, SseEmitter emitter) {
        Deque<RespostaMessage> fila = pendentes.get(userId);
        if (fila == null) return;
        RespostaMessage r;
        while ((r = fila.pollFirst()) != null) {
            if (!enviarPara(emitter, userId, r)) {
                fila.addFirst(r);
                break;
            }
        }
    }

    private boolean enviarPara(SseEmitter emitter, String userId, RespostaMessage resposta) {
        try {
            emitter.send(SseEmitter.event()
                    .id(resposta.correlationId())
                    .name("resposta")
                    .data(resposta, MediaType.APPLICATION_JSON));
            return true;
        } catch (IOException | IllegalStateException e) {
            remover(userId, emitter);
            return false;
        }
    }

    private void remover(String userId, SseEmitter emitter) {
        List<SseEmitter> lista = emitters.get(userId);
        if (lista != null) lista.remove(emitter);
    }

    /** Comentário SSE a cada 25s para proxies/navegadores não derrubarem a conexão ociosa. */
    @Scheduled(fixedRate = 25_000)
    void heartbeat() {
        emitters.forEach((userId, lista) -> {
            for (SseEmitter emitter : lista) {
                try {
                    emitter.send(SseEmitter.event().comment("ping"));
                } catch (IOException | IllegalStateException e) {
                    remover(userId, emitter);
                }
            }
        });
    }
}
