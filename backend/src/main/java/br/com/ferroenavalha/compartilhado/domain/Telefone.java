package br.com.ferroenavalha.compartilhado.domain;

public record Telefone(String valor) {

    public Telefone {
        valor = valor == null ? "" : valor.trim();
        if (valor.length() > RegraExpediente.TELEFONE_MAX) {
            throw new ValidacaoException("telefone", "O telefone excede o limite permitido.");
        }
    }

    public static Telefone de(String valor) {
        return new Telefone(valor);
    }
}
