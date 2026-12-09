package br.com.ferroenavalha.pagamento.repository;

import br.com.ferroenavalha.pagamento.domain.Pagamento;
import java.util.List;
import java.util.Optional;

public interface PagamentoRepository {

    List<Pagamento> listarTodos();

    Optional<Pagamento> buscarPorId(String id);

    Optional<Pagamento> buscarPorAgendamentoId(String agendamentoId);

    boolean existePorAgendamentoId(String agendamentoId);

    Pagamento inserir(Pagamento pagamento);

    void excluirPorId(String id);
}
