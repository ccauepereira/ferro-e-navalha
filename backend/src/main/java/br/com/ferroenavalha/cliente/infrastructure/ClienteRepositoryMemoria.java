package br.com.ferroenavalha.cliente.infrastructure;

import br.com.ferroenavalha.cliente.domain.Cliente;
import br.com.ferroenavalha.cliente.repository.ClienteRepository;
import br.com.ferroenavalha.compartilhado.domain.CodigoErro;
import br.com.ferroenavalha.compartilhado.domain.ConflitoNegocioException;
import br.com.ferroenavalha.compartilhado.domain.RecursoNaoEncontradoException;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.locks.ReadWriteLock;
import java.util.concurrent.locks.ReentrantReadWriteLock;
import org.springframework.stereotype.Repository;

@Repository
public class ClienteRepositoryMemoria implements ClienteRepository {

    private static final String MSG_NAO_ENCONTRADO = "Cliente não encontrado.";

    private final Map<String, Cliente> registros = new LinkedHashMap<>();
    private final ReadWriteLock trava = new ReentrantReadWriteLock();

    @Override
    public List<Cliente> listarTodos() {
        trava.readLock().lock();
        try {
            return registros.values().stream().map(Cliente::copiar).toList();
        } finally {
            trava.readLock().unlock();
        }
    }

    @Override
    public Optional<Cliente> buscarPorId(String id) {
        trava.readLock().lock();
        try {
            Cliente encontrado = registros.get(id);
            return Optional.ofNullable(encontrado).map(Cliente::copiar);
        } finally {
            trava.readLock().unlock();
        }
    }

    @Override
    public Cliente inserir(Cliente cliente) {
        trava.writeLock().lock();
        try {
            if (registros.containsKey(cliente.id())) {
                throw new ConflitoNegocioException(CodigoErro.CONFLITO, "Já existe um cliente com este identificador.");
            }
            Cliente copia = cliente.copiar();
            registros.put(copia.id(), copia);
            return copia.copiar();
        } finally {
            trava.writeLock().unlock();
        }
    }

    @Override
    public Cliente atualizar(Cliente cliente) {
        trava.writeLock().lock();
        try {
            if (!registros.containsKey(cliente.id())) {
                throw new RecursoNaoEncontradoException(MSG_NAO_ENCONTRADO);
            }
            Cliente copia = cliente.copiar();
            registros.put(copia.id(), copia);
            return copia.copiar();
        } finally {
            trava.writeLock().unlock();
        }
    }

    @Override
    public void excluirPorId(String id) {
        trava.writeLock().lock();
        try {
            if (registros.remove(id) == null) {
                throw new RecursoNaoEncontradoException(MSG_NAO_ENCONTRADO);
            }
        } finally {
            trava.writeLock().unlock();
        }
    }

    public void limpar() {
        trava.writeLock().lock();
        try {
            registros.clear();
        } finally {
            trava.writeLock().unlock();
        }
    }
}
