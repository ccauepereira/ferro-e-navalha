package br.com.ferroenavalha.compartilhado.domain;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.Test;

class DinheiroTest {

    @Test
    void somaValoresEmCentavos() {
        Dinheiro total = Dinheiro.deCentavos(1250).somar(Dinheiro.deCentavos(375));

        assertEquals(1625, total.centavos());
    }

    @Test
    void divideComArredondamentoComercial() {
        assertEquals(333, Dinheiro.deCentavos(1000).dividirArredondado(3).centavos());
    }

    @Test
    void multiplicaEConverteParaInteiroDoContrato() {
        assertEquals(2500, Dinheiro.deCentavos(500).multiplicar(5).centavos());
        assertEquals(2500, Dinheiro.deCentavos(2500).paraCentavosInteiro());
    }

    @Test
    void rejeitaValorNegativo() {
        assertThrows(ValidacaoException.class, () -> Dinheiro.deCentavos(-1));
        assertThrows(ValidacaoException.class, () -> Dinheiro.deCentavos(1).multiplicar(-1));
        assertThrows(ValidacaoException.class, () -> Dinheiro.deCentavos(1).dividirArredondado(0));
    }

    @Test
    void protegeOperacoesContraEstouro() {
        assertThrows(ValidacaoException.class, () -> Dinheiro.deCentavos(Long.MAX_VALUE).somar(Dinheiro.deCentavos(1)));
        assertThrows(ValidacaoException.class, () -> Dinheiro.deCentavos(Long.MAX_VALUE).multiplicar(2));
        assertThrows(ValidacaoException.class, () -> Dinheiro.deCentavos(Integer.MAX_VALUE + 1L)
                .paraCentavosInteiro());
    }
}
