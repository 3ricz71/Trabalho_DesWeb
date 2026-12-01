package com.tutoria.worker.dto;

/** Contrato com o Gateway. status: "OK" ou "ERRO". */
public record RespostaMessage(String correlationId, String userId, String texto, String status) {}
