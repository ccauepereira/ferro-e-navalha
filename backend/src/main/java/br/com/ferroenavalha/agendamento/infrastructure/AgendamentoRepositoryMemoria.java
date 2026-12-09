package br.com.ferroenavalha.agendamento.infrastructure;

import br.com.ferroenavalha.agendamento.domain.Agendamento;
import br.com.ferroenavalha.agendamento.domain.StatusAgendamento;
import br.com.ferroenavalha.agendamento.repository.AgendamentoRepository;
import br.com.ferroenavalha.compartilhado.domain.CodigoErro;
import br.com.ferroenavalha.compartilhado.domain.ConflitoNegocioException;
import br.com.ferroenavalha.compartilhado.domain.RecursoNaoEncontradoException;
import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.concurrent.locks.ReadWriteLock;
import java.util.concurrent.locks.ReentrantReadWriteLock;
import org.springframework.stereotype.Repository;

@Repository
public class AgendamentoRepositoryMemoria implements AgendamentoRepository {

    private static final String MSG_NAO_ENCONTRADO = "Agendamento não encontrado.";

    private final Map<String, Agendamento> registros = new LinkedHashMap<>();
    private final ReadWriteLock trava = new ReentrantReadWriteLock();

    @Override
    public List<Agendamento> listarTodos() {
        trava.readLock().lock();
        try {
            return registros.values().stream().map(Agendamento::copiar).toList();
        } finally {
            trava.readLock().unlock();
        }
    }

    @Override
    public List<Agendamento> listarPorData(LocalDate data) {
        trava.readLock().lock();
        try {
            return registros.values().stream()
                    .filter(item -> item.data().equals(data))
                    .map(Agendamento::copiar)
                    .toList();
        } finally {
            trava.readLock().unlock();
        }
    }

    @Override
    public Optional<Agendamento> buscarPorId(String id) {
        trava.readLock().lock();
        try {
            Agendamento encontrado = registros.get(id);
            return Optional.ofNullable(encontrado).map(Agendamento::copiar);
        } finally {
            trava.readLock().unlock();
        }
    }

    @Override
    public Agendamento inserir(Agendamento agendamento) {
        trava.writeLock().lock();
        try {
            if (registros.containsKey(agendamento.id())) {
                throw new ConflitoNegocioException(
                        CodigoErro.CONFLITO,
                        "Já existe um agendamento com este identificador."
                );
            }
            Agendamento copia = agendamento.copiar();
            registros.put(copia.id(), copia);
            return copia.copiar();
        } finally {
            trava.writeLock().unlock();
        }
    }

    @Override
    public Agendamento atualizar(Agendamento agendamento) {
        trava.writeLock().lock();
        try {
            if (!registros.containsKey(agendamento.id())) {
                throw new RecursoNaoEncontradoException(MSG_NAO_ENCONTRADO);
            }
            Agendamento copia = agendamento.copiar();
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

    @Override
    public boolean existeVinculoComCliente(String clienteId) {
        trava.readLock().lock();
        try {
            return registros.values().stream()
                    .anyMatch(item -> Objects.equals(item.clienteId(), clienteId));
        } finally {
            trava.readLock().unlock();
        }
    }

    @Override
    public boolean existeVinculoComProfissional(String profissionalId) {
        trava.readLock().lock();
        try {
            return registros.values().stream()
                    .anyMatch(item -> Objects.equals(item.profissionalId(), profissionalId));
        } finally {
            trava.readLock().unlock();
        }
    }

    @Override
    public boolean existeAgendadoParaProfissional(String profissionalId) {
        trava.readLock().lock();
        try {
            return registros.values().stream()
                    .anyMatch(item -> Objects.equals(item.profissionalId(), profissionalId)
                            && item.status() == StatusAgendamento.AGENDADO);
        } finally {
            trava.readLock().unlock();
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
