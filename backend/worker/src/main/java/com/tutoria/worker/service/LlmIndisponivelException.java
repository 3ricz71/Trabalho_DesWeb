package com.tutoria.worker.service;

/** A LLM falhou em todas as tentativas. */
public class LlmIndisponivelException extends RuntimeException {
    public LlmIndisponivelException(String message, Throwable cause) {
        super(message, cause);
    }
}
