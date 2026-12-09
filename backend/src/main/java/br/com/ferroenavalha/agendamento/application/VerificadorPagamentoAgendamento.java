package br.com.ferroenavalha.agendamento.application;

public interface VerificadorPagamentoAgendamento {

    boolean possuiPagamentoAtivo(String agendamentoId);
}
