package br.com.ferroenavalha.agendamento.domain;

import br.com.ferroenavalha.profissional.domain.CategoriaProfissional;
import java.time.LocalDate;
import java.time.LocalTime;

public record DadosAgendamento(
        String clienteId,
        String clienteNome,
        String telefone,
        CategoriaProfissional categoriaProfissional,
        int quantidade,
        int prioridade,
        ModalidadeAtendimento modalidade,
        LocalDate data,
        LocalTime horario,
        String observacoes) {
}
