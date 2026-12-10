package br.com.ferroenavalha.cliente.controller;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ClienteRequest(@NotBlank @Size(max = 100) String nome,
        @Size(max = 24) String telefone,
        @Size(max = 120) String email,
        @Size(max = 200) String observacoes) {
}
