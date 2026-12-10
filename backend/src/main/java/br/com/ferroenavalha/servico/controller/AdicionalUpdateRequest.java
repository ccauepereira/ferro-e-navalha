package br.com.ferroenavalha.servico.controller;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record AdicionalUpdateRequest(@NotNull @Size(min = 1, max = 100) String nome,
        @NotNull @Min(0) Long precoCentavos,
        @NotNull @Min(0) @Max(180) Integer duracaoMinutos,
        @NotNull Boolean ativo) {
}
