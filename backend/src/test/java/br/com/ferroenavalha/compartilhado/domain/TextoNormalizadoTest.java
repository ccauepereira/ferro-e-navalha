package br.com.ferroenavalha.compartilhado.domain;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.Test;

class TextoNormalizadoTest {

    @Test
    void normalizaAcentosEspacosECaixa() {
        assertEquals("barbearia ferro", TextoNormalizado.normalizarParaBusca("  Barbearia Férro  "));
    }

    @Test
    void trataValoresOpcionaisEAusentes() {
        assertEquals("", TextoNormalizado.normalizarParaBusca(null));
        assertEquals("", TextoNormalizado.normalizarParaBusca("   "));
        assertEquals("valor", TextoNormalizado.limparOpcional(" valor "));
        assertEquals("", TextoNormalizado.limparOpcional(null));
    }
}
