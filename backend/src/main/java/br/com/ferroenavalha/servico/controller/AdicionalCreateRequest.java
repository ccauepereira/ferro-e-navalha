package br.com.ferroenavalha.servico.controller;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record AdicionalCreateRequest(@NotBlank @Size(max = 100) String nome,
        @Min(0) @NotNull Long precoCentavos,
        @Min(0) @Max(180) @NotNull Integer duracaoMinutos) {
}
