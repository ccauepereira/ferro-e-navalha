package br.com.ferroenavalha.agendamento.controller;

import br.com.ferroenavalha.agendamento.domain.Agendamento;
import br.com.ferroenavalha.agendamento.domain.ModalidadeAtendimento;
import br.com.ferroenavalha.agendamento.domain.StatusAgendamento;
import br.com.ferroenavalha.profissional.domain.CategoriaProfissional;

import java.time.LocalDate;
import java.util.List;

public record AgendamentoResponse(String id, String clienteId, String clienteNome, String telefone, String servicoId,
        String servicoNome, CategoriaProfissional categoriaProfissional, String profissionalId, String profissionalNome,
        List<String> adicionaisIds, List<String> adicionaisNomes, int quantidade, int prioridade,
        ModalidadeAtendimento modalidade, LocalDate data, String horario, String observacoes, int duracaoMinutos,
        long valorCentavos, StatusAgendamento status, long criadoEm, long atualizadoEm) {
    public AgendamentoResponse {
        adicionaisIds = List.copyOf(adicionaisIds);
        adicionaisNomes = List.copyOf(adicionaisNomes);
    }

    public static AgendamentoResponse de(Agendamento agendamento) {
        return new AgendamentoResponse(
                agendamento.id(),
                agendamento.clienteId(),
                agendamento.clienteNome(),
                agendamento.telefone().valor(),
                agendamento.servicoId(),
                agendamento.servicoNome(),
                agendamento.categoriaProfissional(),
                agendamento.profissionalId(),
                agendamento.profissionalNome(),
                agendamento.adicionaisIds(),
                agendamento.adicionaisNomes(),
                agendamento.quantidade(),
                agendamento.prioridade(),
                agendamento.modalidade(),
                agendamento.data(),
                agendamento.horario().toString(),
                agendamento.observacoes(),
                agendamento.duracao().minutos(),
                agendamento.valor().centavos(),
                agendamento.status(),
                agendamento.criadoEm(),
                agendamento.atualizadoEm());
    }
}
