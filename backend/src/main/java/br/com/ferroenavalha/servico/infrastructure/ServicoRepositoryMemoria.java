package br.com.ferroenavalha.servico.infrastructure;

import br.com.ferroenavalha.compartilhado.domain.CodigoErro;
import br.com.ferroenavalha.compartilhado.domain.ConflitoNegocioException;
import br.com.ferroenavalha.compartilhado.domain.RecursoNaoEncontradoException;
import br.com.ferroenavalha.servico.domain.CategoriaServico;
import br.com.ferroenavalha.servico.domain.Servico;
import br.com.ferroenavalha.servico.repository.ServicoRepository;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.locks.ReadWriteLock;
import java.util.concurrent.locks.ReentrantReadWriteLock;
import org.springframework.stereotype.Repository;

@Repository
public class ServicoRepositoryMemoria implements ServicoRepository {

    private static final String MSG_NAO_ENCONTRADO = "Serviço não encontrado.";

    private final Map<String, Servico> registros = new LinkedHashMap<>();
    private final ReadWriteLock trava = new ReentrantReadWriteLock();

    public ServicoRepositoryMemoria() {
        reiniciarCatalogoPadrao();
    }

    public final void reiniciarCatalogoPadrao() {
        trava.writeLock().lock();
        try {
            registros.clear();
            List<Servico> iniciais = List.of(
                    Servico.reconstituir("SOCIAL", "Corte Social", CategoriaServico.CORTE, 4000L, 30, true),
                    Servico.reconstituir("DEGRADE", "Degradê Navalhado", CategoriaServico.CORTE, 5500L, 45, true),
                    Servico.reconstituir(
                            "BARBA", "Barba Terapia (Toalha Quente)", CategoriaServico.BARBA, 4500L, 30, true
                    ),
                    Servico.reconstituir("COMBO", "Combo Corte + Barba", CategoriaServico.COMBO, 8500L, 60, true),
                    Servico.reconstituir("PLATINADO", "Platinado & Corte", CategoriaServico.QUIMICA, 12000L, 120, true),
                    Servico.reconstituir("NOIVO", "Pacote Dia do Noivo", CategoriaServico.PACOTE, 18000L, 180, true)
            );
            for (Servico servico : iniciais) {
                registros.put(servico.id(), servico);
            }
        } finally {
            trava.writeLock().unlock();
        }
    }

    @Override
    public List<Servico> listarTodos() {
        trava.readLock().lock();
        try {
            return registros.values().stream().map(Servico::copiar).toList();
        } finally {
            trava.readLock().unlock();
        }
    }

    @Override
    public Optional<Servico> buscarPorId(String id) {
        trava.readLock().lock();
        try {
            Servico encontrado = registros.get(id);
            return Optional.ofNullable(encontrado).map(Servico::copiar);
        } finally {
            trava.readLock().unlock();
        }
    }

    @Override
    public Servico inserir(Servico servico) {
        trava.writeLock().lock();
        try {
            if (registros.containsKey(servico.id())) {
                throw new ConflitoNegocioException(CodigoErro.CONFLITO, "Já existe um serviço com este identificador.");
            }
            Servico copia = servico.copiar();
            registros.put(copia.id(), copia);
            return copia.copiar();
        } finally {
            trava.writeLock().unlock();
        }
    }

    @Override
    public Servico atualizar(Servico servico) {
        trava.writeLock().lock();
        try {
            if (!registros.containsKey(servico.id())) {
                throw new RecursoNaoEncontradoException(MSG_NAO_ENCONTRADO);
            }
            Servico copia = servico.copiar();
            registros.put(copia.id(), copia);
            return copia.copiar();
        } finally {
            trava.writeLock().unlock();
        }
    }
}
