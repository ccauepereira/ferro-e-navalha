package br.com.ferroenavalha.profissional.infrastructure;

import br.com.ferroenavalha.compartilhado.domain.CodigoErro;
import br.com.ferroenavalha.compartilhado.domain.ConflitoNegocioException;
import br.com.ferroenavalha.compartilhado.domain.RecursoNaoEncontradoException;
import br.com.ferroenavalha.profissional.domain.Profissional;
import br.com.ferroenavalha.profissional.repository.ProfissionalRepository;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.locks.ReadWriteLock;
import java.util.concurrent.locks.ReentrantReadWriteLock;
import org.springframework.stereotype.Repository;

@Repository
public class ProfissionalRepositoryMemoria implements ProfissionalRepository {

    private static final String MSG_NAO_ENCONTRADO = "Profissional não encontrado.";

    private final Map<String, Profissional> registros = new LinkedHashMap<>();
    private final ReadWriteLock trava = new ReentrantReadWriteLock();

    @Override
    public List<Profissional> listarTodos() {
        trava.readLock().lock();
        try {
            return registros.values().stream().map(Profissional::copiar).toList();
        } finally {
            trava.readLock().unlock();
        }
    }

    @Override
    public Optional<Profissional> buscarPorId(String id) {
        trava.readLock().lock();
        try {
            Profissional encontrado = registros.get(id);
            return Optional.ofNullable(encontrado).map(Profissional::copiar);
        } finally {
            trava.readLock().unlock();
        }
    }

    @Override
    public Profissional inserir(Profissional profissional) {
        trava.writeLock().lock();
        try {
            if (registros.containsKey(profissional.id())) {
                throw new ConflitoNegocioException(
                        CodigoErro.CONFLITO,
                        "Já existe um profissional com este identificador."
                );
            }
            Profissional copia = profissional.copiar();
            registros.put(copia.id(), copia);
            return copia.copiar();
        } finally {
            trava.writeLock().unlock();
        }
    }

    @Override
    public Profissional atualizar(Profissional profissional) {
        trava.writeLock().lock();
        try {
            if (!registros.containsKey(profissional.id())) {
                throw new RecursoNaoEncontradoException(MSG_NAO_ENCONTRADO);
            }
            Profissional copia = profissional.copiar();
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
