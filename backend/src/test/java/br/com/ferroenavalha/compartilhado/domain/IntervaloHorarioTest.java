package br.com.ferroenavalha.compartilhado.domain;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.LocalDate;
import java.time.LocalTime;
import org.junit.jupiter.api.Test;

class IntervaloHorarioTest {

    private static final LocalDate DATA = LocalDate.of(2026, 12, 10);

    @Test
    void intervalosAdjacentesNaoSeSobrepoem() {
        IntervaloHorario primeiro = IntervaloHorario.de(DATA, LocalTime.of(10, 0), new Duracao(30));
        IntervaloHorario seguinte = IntervaloHorario.de(DATA, LocalTime.of(10, 30), new Duracao(30));

        assertFalse(primeiro.sobrepoe(seguinte));
    }

    @Test
    void aceitaAtendimentoQueTerminaNoFechamento() {
        IntervaloHorario atendimento = IntervaloHorario.de(DATA, LocalTime.of(20, 30), new Duracao(30));

        assertTrue(atendimento.estaDentroDoExpediente(RegraExpediente.ABERTURA, RegraExpediente.FECHAMENTO));
    }
}
