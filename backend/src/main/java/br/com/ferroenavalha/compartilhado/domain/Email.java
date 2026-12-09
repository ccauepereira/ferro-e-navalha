package br.com.ferroenavalha.compartilhado.domain;

import java.util.regex.Pattern;

public record Email(String valor) {

    private static final Pattern PADRAO_EMAIL = Pattern.compile("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$");

    public Email {
        valor = valor == null ? "" : valor.trim();
        if (!valor.isEmpty()
                && (valor.length() > RegraExpediente.EMAIL_MAX || !PADRAO_EMAIL.matcher(valor).matches())) {
            throw new ValidacaoException("cliente-email", "Informe um e-mail válido.");
        }
    }

    public static Email de(String valor) {
        return new Email(valor);
    }
}
