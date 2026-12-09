package br.com.ferroenavalha.compartilhado.domain;

import java.util.List;

public class RecursoNaoEncontradoException extends ExcecaoDominio {

    private static final long serialVersionUID = 1L;
    private static final int HTTP_NOT_FOUND = 404;

    public RecursoNaoEncontradoException(String mensagem) {
        super(CodigoErro.NAO_ENCONTRADO, mensagem, HTTP_NOT_FOUND, List.of());
    }

    public RecursoNaoEncontradoException(String campo, String mensagem) {
        super(CodigoErro.NAO_ENCONTRADO, mensagem, HTTP_NOT_FOUND, List.of(new DetalheErro(campo, mensagem)));
    }
}
