package com.tutoria.gateway.dto;

/** Mensagem publicada em perguntas.queue (contrato com o Worker). */
public record PerguntaMessage(String correlationId, String userId, String texto) {}
