package br.com.ferroenavalha.servico.controller;

import br.com.ferroenavalha.servico.domain.CategoriaServico;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ServicoCreateRequest(@NotBlank @Size(max = 100) String nome,
        @NotNull CategoriaServico categoria,
        @NotNull @Min(0) Long precoCentavos,
        @NotNull @Min(5) @Max(480) Integer duracaoMinutos) {
}
