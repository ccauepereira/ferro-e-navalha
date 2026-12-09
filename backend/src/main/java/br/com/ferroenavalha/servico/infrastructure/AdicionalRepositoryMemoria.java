package br.com.ferroenavalha.servico.infrastructure;

import br.com.ferroenavalha.compartilhado.domain.CodigoErro;
import br.com.ferroenavalha.compartilhado.domain.ConflitoNegocioException;
import br.com.ferroenavalha.compartilhado.domain.RecursoNaoEncontradoException;
import br.com.ferroenavalha.servico.domain.Adicional;
import br.com.ferroenavalha.servico.repository.AdicionalRepository;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.locks.ReadWriteLock;
import java.util.concurrent.locks.ReentrantReadWriteLock;
import org.springframework.stereotype.Repository;

@Repository
public class AdicionalRepositoryMemoria implements AdicionalRepository {

    private static final String MSG_NAO_ENCONTRADO = "Adicional não encontrado.";

    private final Map<String, Adicional> registros = new LinkedHashMap<>();
    private final ReadWriteLock trava = new ReentrantReadWriteLock();

    public AdicionalRepositoryMemoria() {
        reiniciarCatalogoPadrao();
    }

    public final void reiniciarCatalogoPadrao() {
        trava.writeLock().lock();
        try {
            registros.clear();
            List<Adicional> iniciais = List.of(
                    Adicional.reconstituir("SOBRANCELHA", "Sobrancelha na Navalha", 1500L, 10, true),
                    Adicional.reconstituir("HIDRATACAO", "Hidratação Capilar", 2500L, 20, true),
                    Adicional.reconstituir("PELE", "Limpeza de Pele Express", 3000L, 20, true),
                    Adicional.reconstituir("PIGMENTACAO", "Pigmentação de Barba", 2000L, 15, true),
                    Adicional.reconstituir("MASSAGEM", "Massagem Facial", 1800L, 15, true),
                    Adicional.reconstituir("CAFE", "Café Espresso", 0L, 0, true)
            );
            for (Adicional adicional : iniciais) {
                registros.put(adicional.id(), adicional);
            }
        } finally {
            trava.writeLock().unlock();
        }
    }

    @Override
    public List<Adicional> listarTodos() {
        trava.readLock().lock();
        try {
            return registros.values().stream().map(Adicional::copiar).toList();
        } finally {
            trava.readLock().unlock();
        }
    }

    @Override
    public Optional<Adicional> buscarPorId(String id) {
        trava.readLock().lock();
        try {
            Adicional encontrado = registros.get(id);
            return Optional.ofNullable(encontrado).map(Adicional::copiar);
        } finally {
            trava.readLock().unlock();
        }
    }

    @Override
    public Adicional inserir(Adicional adicional) {
        trava.writeLock().lock();
        try {
            if (registros.containsKey(adicional.id())) {
                throw new ConflitoNegocioException(
                        CodigoErro.CONFLITO,
                        "Já existe um adicional com este identificador."
                );
            }
            Adicional copia = adicional.copiar();
            registros.put(copia.id(), copia);
            return copia.copiar();
        } finally {
            trava.writeLock().unlock();
        }
    }

    @Override
    public Adicional atualizar(Adicional adicional) {
        trava.writeLock().lock();
        try {
            if (!registros.containsKey(adicional.id())) {
                throw new RecursoNaoEncontradoException(MSG_NAO_ENCONTRADO);
            }
            Adicional copia = adicional.copiar();
            registros.put(copia.id(), copia);
            return copia.copiar();
        } finally {
            trava.writeLock().unlock();
        }
    }
}
