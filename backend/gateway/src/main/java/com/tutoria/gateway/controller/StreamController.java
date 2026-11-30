package com.tutoria.gateway.controller;

import com.tutoria.gateway.service.SseRegistry;
import org.springframework.http.MediaType;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

@RestController
@RequestMapping("/api/stream")
public class StreamController {

    private final SseRegistry sseRegistry;

    public StreamController(SseRegistry sseRegistry) {
        this.sseRegistry = sseRegistry;
    }

    /** Stream vinculado ao usuário do token. O React deve abrir este stream ANTES de enviar perguntas. */
    @GetMapping(produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter abrir(Authentication auth) {
        return sseRegistry.registrar(auth.getName());
    }
}
