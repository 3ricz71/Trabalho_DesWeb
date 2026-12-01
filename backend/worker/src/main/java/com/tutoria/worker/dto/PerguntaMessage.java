package com.tutoria.worker.dto;

/** Contrato com o Gateway: mesmos campos (o pacote pode ser diferente). */
public record PerguntaMessage(String correlationId, String userId, String texto) {}
