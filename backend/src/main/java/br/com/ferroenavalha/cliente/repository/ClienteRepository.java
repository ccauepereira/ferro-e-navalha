package br.com.ferroenavalha.cliente.repository;

import br.com.ferroenavalha.cliente.domain.Cliente;
import java.util.List;
import java.util.Optional;

public interface ClienteRepository {

    List<Cliente> listarTodos();

    Optional<Cliente> buscarPorId(String id);

    Cliente inserir(Cliente cliente);

    Cliente atualizar(Cliente cliente);

    void excluirPorId(String id);
}
