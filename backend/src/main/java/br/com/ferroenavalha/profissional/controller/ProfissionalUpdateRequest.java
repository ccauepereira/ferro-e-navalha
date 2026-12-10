package br.com.ferroenavalha.profissional.controller;

import br.com.ferroenavalha.profissional.domain.CategoriaProfissional;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ProfissionalUpdateRequest(@NotNull @Size(min = 1, max = 100) String nome,
        @Size(max = 100) String especialidade,
        @NotNull CategoriaProfissional categoria,
        @Size(max = 100) String disponibilidade,
        @NotNull Boolean ativo) {
}
