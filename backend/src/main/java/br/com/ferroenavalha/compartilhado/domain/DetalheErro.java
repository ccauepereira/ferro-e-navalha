package br.com.ferroenavalha.compartilhado.domain;

import java.io.Serializable;
import java.util.Objects;

public record DetalheErro(String campo, String mensagem) implements Serializable {

    private static final long serialVersionUID = 1L;

    public DetalheErro {
        Objects.requireNonNull(mensagem, "A mensagem do detalhe de erro é obrigatória.");
    }
}
