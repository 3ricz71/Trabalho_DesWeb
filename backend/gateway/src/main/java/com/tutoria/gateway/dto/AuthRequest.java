package com.tutoria.gateway.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record AuthRequest(
        // sem pontos: o username vira parte da routing key "resposta.<userId>" (topic exchange)
        @NotBlank @Size(min = 3, max = 30)
        @Pattern(regexp = "^[A-Za-z0-9_-]+$", message = "Use apenas letras, números, _ e -")
        String username,
        @NotBlank @Size(min = 6, max = 100) String password) {}
