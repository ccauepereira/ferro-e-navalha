package br.com.ferroenavalha.agendamento.application;

import br.com.ferroenavalha.agendamento.domain.ModalidadeAtendimento;
import br.com.ferroenavalha.agendamento.domain.StatusAgendamento;
import java.time.LocalDate;

public record FiltroAgendamento(
        LocalDate data,
        StatusAgendamento status,
        ModalidadeAtendimento modalidade,
        String profissionalId,
        String busca) {
}
