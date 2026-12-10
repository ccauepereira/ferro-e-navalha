package br.com.ferroenavalha.compartilhado.domain;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.Test;

class EmailTest {

    @Test
    void removeEspacosNasExtremidades() {
        assertEquals("cliente@exemplo.com", Email.de(" cliente@exemplo.com ").valor());
    }

    @Test
    void permiteEmailVazioOpcional() {
        assertEquals("", Email.de("  ").valor());
    }

    @Test
    void rejeitaEmailMalformado() {
        assertThrows(ValidacaoException.class, () -> Email.de("email-invalido"));
    }
}
