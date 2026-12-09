package br.com.ferroenavalha.compartilhado.domain;

import java.util.Objects;

public record Duracao(int minutos) {

    public static final Duracao ZERO = new Duracao(0);

    public Duracao {
        if (minutos < 0) {
            throw new ValidacaoException("A duração em minutos não pode ser negativa.");
        }
    }

    public static Duracao deMinutos(int minutos) {
        return new Duracao(minutos);
    }

    public static Duracao validarFaixa(int minutos, int minimo, int maximo, String campo, String mensagem) {
        if (minutos < minimo || minutos > maximo) {
            throw new ValidacaoException(campo, mensagem);
        }
        return new Duracao(minutos);
    }

    public Duracao somar(Duracao outra) {
        Objects.requireNonNull(outra, "A duração para soma não pode ser nula.");
        try {
            return new Duracao(Math.addExact(this.minutos, outra.minutos));
        } catch (ArithmeticException ex) {
            throw new ValidacaoException("Estouro aritmético ao somar durações.", ex);
        }
    }

    public Duracao multiplicar(int fator) {
        if (fator < 0) {
            throw new ValidacaoException("O multiplicador de duração não pode ser negativo.");
        }
        try {
            return new Duracao(Math.multiplyExact(this.minutos, fator));
        } catch (ArithmeticException ex) {
            throw new ValidacaoException("Estouro aritmético ao multiplicar duração.", ex);
        }
    }
}
