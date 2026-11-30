package com.tutoria.gateway.dto;

/** Mensagem consumida de respostas.queue (contrato com o Worker). status: "OK" ou "ERRO". */
public record RespostaMessage(String correlationId, String userId, String texto, String status) {}
