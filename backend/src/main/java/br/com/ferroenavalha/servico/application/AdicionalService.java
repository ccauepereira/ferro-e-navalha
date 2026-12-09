package br.com.ferroenavalha.servico.application;

import br.com.ferroenavalha.compartilhado.application.SincronizadorOperacoes;
import br.com.ferroenavalha.compartilhado.domain.RecursoNaoEncontradoException;
import br.com.ferroenavalha.servico.domain.Adicional;
import br.com.ferroenavalha.servico.repository.AdicionalRepository;
import java.util.List;
import java.util.Objects;
import org.springframework.stereotype.Service;

@Service
public class AdicionalService {

    private static final String MSG_NAO_ENCONTRADO = "Adicional não encontrado.";

    private final AdicionalRepository adicionalRepository;
    private final SincronizadorOperacoes sincronizador;

    public AdicionalService(AdicionalRepository adicionalRepository, SincronizadorOperacoes sincronizador) {
        this.adicionalRepository = Objects.requireNonNull(adicionalRepository);
        this.sincronizador = Objects.requireNonNull(sincronizador);
    }

    public List<Adicional> listar(Boolean ativo) {
        return adicionalRepository.listarTodos().stream()
                .filter(adicional -> ativo == null || adicional.ativo() == ativo)
                .toList();
    }

    public Adicional criar(String nome, long precoCentavos, int duracaoMinutos) {
        Adicional novo = Adicional.criar(nome, precoCentavos, duracaoMinutos);
        return adicionalRepository.inserir(novo);
    }

    public Adicional atualizar(String id, String nome, long precoCentavos, int duracaoMinutos, boolean ativo) {
        return sincronizador.executar(() -> {
            Adicional existente = adicionalRepository.buscarPorId(id)
                    .orElseThrow(() -> new RecursoNaoEncontradoException(MSG_NAO_ENCONTRADO));
            existente.atualizar(nome, precoCentavos, duracaoMinutos, ativo);
            return adicionalRepository.atualizar(existente);
        });
    }
}
