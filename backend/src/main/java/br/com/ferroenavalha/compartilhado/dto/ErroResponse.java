package br.com.ferroenavalha.compartilhado.dto;

import java.util.List;

public record ErroResponse(String codigo, String mensagem, List<ErroDetalheResponse> detalhes) {

    public ErroResponse(String codigo, String mensagem, List<ErroDetalheResponse> detalhes) {
        this.codigo = codigo;
        this.mensagem = mensagem;
        this.detalhes = detalhes == null ? List.of() : List.copyOf(detalhes);
    }
}
