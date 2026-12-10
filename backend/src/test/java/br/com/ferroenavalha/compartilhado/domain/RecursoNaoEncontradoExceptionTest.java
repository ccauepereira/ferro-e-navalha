package br.com.ferroenavalha.compartilhado.domain;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.Test;

class RecursoNaoEncontradoExceptionTest {

    @Test
    void representaRecursoAusenteComStatusHttp404() {
        RecursoNaoEncontradoException erro = new RecursoNaoEncontradoException("Cliente não encontrado.");

        assertEquals(CodigoErro.NAO_ENCONTRADO, erro.codigo());
        assertEquals(404, erro.statusHttp());
        assertEquals("Cliente não encontrado.", erro.getMessage());
        assertEquals(0, erro.detalhes().size());
    }

    @Test
    void preservaCampoDoRecursoAusente() {
        RecursoNaoEncontradoException erro = new RecursoNaoEncontradoException("clienteId", "Cliente ausente.");

        assertEquals("clienteId", erro.detalhes().getFirst().campo());
    }
}
