package br.com.ferroenavalha.profissional.controller;

import br.com.ferroenavalha.profissional.domain.CategoriaProfissional;
import br.com.ferroenavalha.profissional.domain.Profissional;

public record ProfissionalResponse(String id, String nome, String especialidade, CategoriaProfissional categoria,
        String disponibilidade, boolean ativo) {
    public static ProfissionalResponse de(Profissional profissional) {
        return new ProfissionalResponse(
                profissional.id(),
                profissional.nome(),
                profissional.especialidade(),
                profissional.categoria(),
                profissional.disponibilidade(),
                profissional.ativo());
    }
}
