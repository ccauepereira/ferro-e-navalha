package br.com.ferroenavalha.compartilhado.dto;

import br.com.ferroenavalha.compartilhado.domain.DetalheErro;

public record ErroDetalheResponse(String campo, String mensagem) {

    public static ErroDetalheResponse de(DetalheErro detalhe) {
        return new ErroDetalheResponse(detalhe.campo(), detalhe.mensagem());
    }
}
