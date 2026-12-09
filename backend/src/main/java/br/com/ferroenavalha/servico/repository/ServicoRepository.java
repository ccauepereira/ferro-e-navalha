package br.com.ferroenavalha.servico.repository;

import br.com.ferroenavalha.servico.domain.Servico;
import java.util.List;
import java.util.Optional;

public interface ServicoRepository {

    List<Servico> listarTodos();

    Optional<Servico> buscarPorId(String id);

    Servico inserir(Servico servico);

    Servico atualizar(Servico servico);
}
