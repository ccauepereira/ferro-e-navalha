package br.com.ferroenavalha.compartilhado.domain;

import java.util.List;

public class ConflitoNegocioException extends ExcecaoDominio {

    private static final long serialVersionUID = 1L;
    private static final int HTTP_CONFLICT = 409;

    public ConflitoNegocioException(CodigoErro codigo, String mensagem) {
        super(codigo, mensagem, HTTP_CONFLICT, List.of());
    }

    public ConflitoNegocioException(CodigoErro codigo, String campo, String mensagem) {
        super(codigo, mensagem, HTTP_CONFLICT, List.of(new DetalheErro(campo, mensagem)));
    }
}
