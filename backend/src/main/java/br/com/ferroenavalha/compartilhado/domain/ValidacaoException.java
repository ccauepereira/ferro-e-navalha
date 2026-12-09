package br.com.ferroenavalha.compartilhado.domain;

import java.util.List;

public class ValidacaoException extends ExcecaoDominio {

    private static final long serialVersionUID = 1L;
    private static final int HTTP_BAD_REQUEST = 400;

    public ValidacaoException(String mensagem) {
        super(CodigoErro.VALIDACAO, mensagem, HTTP_BAD_REQUEST, List.of());
    }

    public ValidacaoException(String mensagem, Throwable causa) {
        super(CodigoErro.VALIDACAO, mensagem, HTTP_BAD_REQUEST, List.of(), causa);
    }

    public ValidacaoException(String campo, String mensagem) {
        super(CodigoErro.VALIDACAO, mensagem, HTTP_BAD_REQUEST, List.of(new DetalheErro(campo, mensagem)));
    }

    public ValidacaoException(String mensagem, List<DetalheErro> detalhes) {
        super(CodigoErro.VALIDACAO, mensagem, HTTP_BAD_REQUEST, detalhes);
    }
}
