package br.com.ferroenavalha.profissional.repository;

import br.com.ferroenavalha.profissional.domain.Profissional;
import java.util.List;
import java.util.Optional;

public interface ProfissionalRepository {

    List<Profissional> listarTodos();

    Optional<Profissional> buscarPorId(String id);

    Profissional inserir(Profissional profissional);

    Profissional atualizar(Profissional profissional);

    void excluirPorId(String id);
}
