package br.com.ferroenavalha.profissional.application;

public interface VerificadorVinculosProfissional {

    boolean possuiAgendamentosParaProfissional(String profissionalId);

    boolean possuiAgendamentosPendentesParaProfissional(String profissionalId);
}
