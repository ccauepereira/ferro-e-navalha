package br.com.ferroenavalha.compartilhado.domain;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.Test;

class DuracaoTest {

    @Test
    void somaEMultiplicaDuracoes() {
        Duracao total = Duracao.deMinutos(25).somar(Duracao.deMinutos(15)).multiplicar(2);

        assertEquals(80, total.minutos());
    }

    @Test
    void validaFaixaInclusiva() {
        assertEquals(5, Duracao.validarFaixa(5, 5, 30, "duracao", "Inválida.").minutos());
        assertEquals(30, Duracao.validarFaixa(30, 5, 30, "duracao", "Inválida.").minutos());
    }

    @Test
    void rejeitaValorNegativoEFaixaInvalida() {
        assertThrows(ValidacaoException.class, () -> Duracao.deMinutos(-1));
        assertThrows(ValidacaoException.class, () -> Duracao.validarFaixa(31, 5, 30, "duracao", "Inválida."));
        assertThrows(ValidacaoException.class, () -> Duracao.deMinutos(10).multiplicar(-1));
    }

    @Test
    void protegeOperacoesContraEstouro() {
        assertThrows(ValidacaoException.class, () -> new Duracao(Integer.MAX_VALUE).somar(Duracao.deMinutos(1)));
        assertThrows(ValidacaoException.class, () -> new Duracao(Integer.MAX_VALUE).multiplicar(2));
    }
}
