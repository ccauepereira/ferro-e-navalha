package br.com.ferroenavalha.pagamento.infrastructure;

import br.com.ferroenavalha.compartilhado.domain.CodigoErro;
import br.com.ferroenavalha.compartilhado.domain.ConflitoNegocioException;
import br.com.ferroenavalha.compartilhado.domain.RecursoNaoEncontradoException;
import br.com.ferroenavalha.pagamento.domain.Pagamento;
import br.com.ferroenavalha.pagamento.repository.PagamentoRepository;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.locks.ReadWriteLock;
import java.util.concurrent.locks.ReentrantReadWriteLock;
import org.springframework.stereotype.Repository;

@Repository
public class PagamentoRepositoryMemoria implements PagamentoRepository {

    private static final String MSG_NAO_ENCONTRADO = "Pagamento não encontrado.";

    private final Map<String, Pagamento> registros = new LinkedHashMap<>();
    private final Map<String, String> indicePorAgendamento = new LinkedHashMap<>();
    private final ReadWriteLock trava = new ReentrantReadWriteLock();

    @Override
    public List<Pagamento> listarTodos() {
        trava.readLock().lock();
        try {
            return registros.values().stream().map(Pagamento::copiar).toList();
        } finally {
            trava.readLock().unlock();
        }
    }

    @Override
    public Optional<Pagamento> buscarPorId(String id) {
        trava.readLock().lock();
        try {
            Pagamento encontrado = registros.get(id);
            return Optional.ofNullable(encontrado).map(Pagamento::copiar);
        } finally {
            trava.readLock().unlock();
        }
    }

    @Override
    public Optional<Pagamento> buscarPorAgendamentoId(String agendamentoId) {
        trava.readLock().lock();
        try {
            String pagamentoId = indicePorAgendamento.get(agendamentoId);
            if (pagamentoId == null) {
                return Optional.empty();
            }
            return Optional.ofNullable(registros.get(pagamentoId)).map(Pagamento::copiar);
        } finally {
            trava.readLock().unlock();
        }
    }

    @Override
    public boolean existePorAgendamentoId(String agendamentoId) {
        trava.readLock().lock();
        try {
            return indicePorAgendamento.containsKey(agendamentoId);
        } finally {
            trava.readLock().unlock();
        }
    }

    @Override
    public Pagamento inserir(Pagamento pagamento) {
        trava.writeLock().lock();
        try {
            if (registros.containsKey(pagamento.id())) {
                throw new ConflitoNegocioException(
                        CodigoErro.CONFLITO,
                        "Já existe um pagamento com este identificador."
                );
            }
            if (indicePorAgendamento.containsKey(pagamento.agendamentoId())) {
                throw new ConflitoNegocioException(
                        CodigoErro.CONFLITO,
                        "Este atendimento já possui um pagamento registrado."
                );
            }
            Pagamento copia = pagamento.copiar();
            registros.put(copia.id(), copia);
            indicePorAgendamento.put(copia.agendamentoId(), copia.id());
            return copia.copiar();
        } finally {
            trava.writeLock().unlock();
        }
    }

    @Override
    public void excluirPorId(String id) {
        trava.writeLock().lock();
        try {
            Pagamento removido = registros.remove(id);
            if (removido == null) {
                throw new RecursoNaoEncontradoException(MSG_NAO_ENCONTRADO);
            }
            indicePorAgendamento.remove(removido.agendamentoId());
        } finally {
            trava.writeLock().unlock();
        }
    }

    public void limpar() {
        trava.writeLock().lock();
        try {
            registros.clear();
            indicePorAgendamento.clear();
        } finally {
            trava.writeLock().unlock();
        }
    }
}
