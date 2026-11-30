package com.tutoria.gateway.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record PerguntaRequest(
        @NotBlank(message = "O texto da pergunta é obrigatório")
        @Size(max = 2000, message = "A pergunta deve ter no máximo 2000 caracteres")
        String texto) {}
