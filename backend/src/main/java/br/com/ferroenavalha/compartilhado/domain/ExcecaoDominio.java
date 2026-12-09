package br.com.ferroenavalha.compartilhado.domain;

import java.util.List;
import java.util.Objects;

public abstract class ExcecaoDominio extends RuntimeException {

    private static final long serialVersionUID = 1L;

    private final CodigoErro codigo;
    private final int statusHttp;
    private final transient List<DetalheErro> detalhes;

    protected ExcecaoDominio(CodigoErro codigo, String mensagem, int statusHttp, List<DetalheErro> detalhes) {
        super(Objects.requireNonNull(mensagem, "A mensagem da exceção é obrigatória."));
        this.codigo = Objects.requireNonNull(codigo, "O código de erro é obrigatório.");
        this.statusHttp = statusHttp;
        this.detalhes = detalhes == null ? List.of() : List.copyOf(detalhes);
    }

    protected ExcecaoDominio(
            CodigoErro codigo,
            String mensagem,
            int statusHttp,
            List<DetalheErro> detalhes,
            Throwable causa) {
        super(Objects.requireNonNull(mensagem, "A mensagem da exceção é obrigatória."), causa);
        this.codigo = Objects.requireNonNull(codigo, "O código de erro é obrigatório.");
        this.statusHttp = statusHttp;
        this.detalhes = detalhes == null ? List.of() : List.copyOf(detalhes);
    }

    public CodigoErro codigo() {
        return codigo;
    }

    public int statusHttp() {
        return statusHttp;
    }

    public List<DetalheErro> detalhes() {
        return detalhes == null ? List.of() : detalhes;
    }
}
