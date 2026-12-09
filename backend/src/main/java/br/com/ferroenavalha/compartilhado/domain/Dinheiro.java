package br.com.ferroenavalha.compartilhado.domain;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.Objects;

public record Dinheiro(long centavos) {

    private static final long CENTAVOS_MINIMO = 0L;
    public static final Dinheiro ZERO = new Dinheiro(CENTAVOS_MINIMO);

    public Dinheiro {
        if (centavos < CENTAVOS_MINIMO) {
            throw new ValidacaoException("O valor monetário em centavos não pode ser negativo.");
        }
    }

    public static Dinheiro deCentavos(long centavos) {
        return new Dinheiro(centavos);
    }

    public Dinheiro somar(Dinheiro outro) {
        Objects.requireNonNull(outro, "O valor para soma não pode ser nulo.");
        try {
            return new Dinheiro(Math.addExact(this.centavos, outro.centavos));
        } catch (ArithmeticException ex) {
            throw new ValidacaoException("Estouro aritmético ao somar valores monetários.", ex);
        }
    }

    public Dinheiro multiplicar(int fator) {
        if (fator < 0) {
            throw new ValidacaoException("O multiplicador monetário não pode ser negativo.");
        }
        try {
            return new Dinheiro(Math.multiplyExact(this.centavos, (long) fator));
        } catch (ArithmeticException ex) {
            throw new ValidacaoException("Estouro aritmético ao multiplicar valor monetário.", ex);
        }
    }

    public Dinheiro dividirArredondado(int divisor) {
        if (divisor <= 0) {
            throw new ValidacaoException("O divisor para cálculo médio deve ser positivo.");
        }
        BigDecimal resultado = BigDecimal.valueOf(this.centavos)
                .divide(BigDecimal.valueOf(divisor), 0, RoundingMode.HALF_UP);
        return new Dinheiro(resultado.longValueExact());
    }

    public int paraCentavosInteiro() {
        try {
            return Math.toIntExact(this.centavos);
        } catch (ArithmeticException ex) {
            throw new ValidacaoException("Valor em centavos excede o limite de 32 bits do contrato.", ex);
        }
    }
}
