package br.com.ferroenavalha.agendamento.controller;

import br.com.ferroenavalha.agendamento.domain.StatusAgendamento;
import jakarta.validation.constraints.NotNull;

public record AtualizarStatusRequest(@NotNull StatusAgendamento status) {
}
