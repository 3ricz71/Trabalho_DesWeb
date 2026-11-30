package com.tutoria.gateway.controller;

import com.tutoria.gateway.dto.PerguntaMessage;
import com.tutoria.gateway.dto.PerguntaRequest;
import com.tutoria.gateway.dto.PerguntaResponse;
import com.tutoria.gateway.service.PerguntaPublisher;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
@RequestMapping("/api/perguntas")
public class PerguntaController {

    private final PerguntaPublisher publisher;

    public PerguntaController(PerguntaPublisher publisher) {
        this.publisher = publisher;
    }

    @PostMapping
    public ResponseEntity<PerguntaResponse> enviar(@Valid @RequestBody PerguntaRequest request,
                                                   Authentication auth) {
        String correlationId = UUID.randomUUID().toString();
        // userId vem do token validado, nunca do corpo da requisição
        publisher.publicar(new PerguntaMessage(correlationId, auth.getName(), request.texto()));
        return ResponseEntity.accepted().body(new PerguntaResponse(correlationId));
    }
}
