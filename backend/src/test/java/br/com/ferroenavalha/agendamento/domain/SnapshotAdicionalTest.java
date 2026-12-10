package br.com.ferroenavalha.agendamento.domain;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import br.com.ferroenavalha.compartilhado.domain.Dinheiro;
import br.com.ferroenavalha.compartilhado.domain.Duracao;
import br.com.ferroenavalha.servico.domain.Adicional;
import org.junit.jupiter.api.Test;

class SnapshotAdicionalTest {

    @Test
    void capturaDadosDoAdicionalParaHistorico() {
        Adicional adicional = Adicional.criar("Óleo de barba", 1200, 5);
        SnapshotAdicional snapshot = SnapshotAdicional.de(adicional);

        assertEquals(adicional.id(), snapshot.id());
        assertEquals(adicional.nome(), snapshot.nome());
        assertEquals(Dinheiro.deCentavos(1200), snapshot.preco());
        assertEquals(Duracao.deMinutos(5), snapshot.duracao());
    }

    @Test
    void rejeitaAdicionalNulo() {
        assertThrows(NullPointerException.class, () -> SnapshotAdicional.de(null));
    }
}
