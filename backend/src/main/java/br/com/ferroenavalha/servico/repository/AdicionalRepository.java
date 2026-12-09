package br.com.ferroenavalha.servico.repository;

import br.com.ferroenavalha.servico.domain.Adicional;
import java.util.List;
import java.util.Optional;

public interface AdicionalRepository {

    List<Adicional> listarTodos();

    Optional<Adicional> buscarPorId(String id);

    Adicional inserir(Adicional adicional);

    Adicional atualizar(Adicional adicional);
}
