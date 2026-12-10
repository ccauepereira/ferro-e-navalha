package br.com.ferroenavalha.servico.domain;

import br.com.ferroenavalha.compartilhado.domain.ValidacaoException;
import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;

public enum CategoriaServico {
    CORTE("Corte"),
    BARBA("Barba"),
    COMBO("Combo"),
    QUIMICA("Química"),
    PACOTE("Pacote"),
    OUTRO("Outro");

    private final String rotulo;

    CategoriaServico(String rotulo) {
        this.rotulo = rotulo;
    }

    @JsonValue
    public String rotulo() {
        return rotulo;
    }

    @JsonCreator
    public static CategoriaServico deRotulo(String valor) {
        if (valor == null || valor.isBlank()) {
            throw new ValidacaoException("servico-categoria", "Selecione uma categoria válida.");
        }
        String limpo = valor.trim();
        for (CategoriaServico categoria : values()) {
            if (categoria.rotulo.equals(limpo)) {
                return categoria;
            }
        }
        throw new ValidacaoException("servico-categoria", "Selecione uma categoria válida.");
    }
}
