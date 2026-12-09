package br.com.ferroenavalha.agendamento.repository;

import br.com.ferroenavalha.agendamento.domain.Agendamento;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface AgendamentoRepository {

    List<Agendamento> listarTodos();

    List<Agendamento> listarPorData(LocalDate data);

    Optional<Agendamento> buscarPorId(String id);

    Agendamento inserir(Agendamento agendamento);

    Agendamento atualizar(Agendamento agendamento);

    void excluirPorId(String id);

    boolean existeVinculoComCliente(String clienteId);

    boolean existeVinculoComProfissional(String profissionalId);

    boolean existeAgendadoParaProfissional(String profissionalId);
}
