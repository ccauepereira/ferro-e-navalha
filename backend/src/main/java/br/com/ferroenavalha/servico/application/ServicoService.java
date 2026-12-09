package br.com.ferroenavalha.servico.application;

import br.com.ferroenavalha.compartilhado.application.SincronizadorOperacoes;
import br.com.ferroenavalha.compartilhado.domain.RecursoNaoEncontradoException;
import br.com.ferroenavalha.compartilhado.domain.TextoNormalizado;
import br.com.ferroenavalha.servico.domain.CategoriaServico;
import br.com.ferroenavalha.servico.domain.Servico;
import br.com.ferroenavalha.servico.repository.ServicoRepository;
import java.util.List;
import java.util.Objects;
import org.springframework.stereotype.Service;

@Service
public class ServicoService {

    private static final String MSG_NAO_ENCONTRADO = "Serviço não encontrado.";

    private final ServicoRepository servicoRepository;
    private final SincronizadorOperacoes sincronizador;

    public ServicoService(ServicoRepository servicoRepository, SincronizadorOperacoes sincronizador) {
        this.servicoRepository = Objects.requireNonNull(servicoRepository);
        this.sincronizador = Objects.requireNonNull(sincronizador);
    }

    public List<Servico> listar(Boolean ativo, String busca) {
        String termo = TextoNormalizado.normalizarParaBusca(busca);
        return servicoRepository.listarTodos().stream()
                .filter(servico -> ativo == null || servico.ativo() == ativo)
                .filter(servico -> servico.correspondeABusca(termo))
                .toList();
    }

    public Servico criar(String nome, CategoriaServico categoria, long precoCentavos, int duracaoMinutos) {
        Servico novo = Servico.criar(nome, categoria, precoCentavos, duracaoMinutos);
        return servicoRepository.inserir(novo);
    }

    public Servico atualizar(
            String id,
            String nome,
            CategoriaServico categoria,
            long precoCentavos,
            int duracaoMinutos,
            boolean ativo) {
        return sincronizador.executar(() -> {
            Servico existente = servicoRepository.buscarPorId(id)
                    .orElseThrow(() -> new RecursoNaoEncontradoException(MSG_NAO_ENCONTRADO));
            existente.atualizar(nome, categoria, precoCentavos, duracaoMinutos, ativo);
            return servicoRepository.atualizar(existente);
        });
    }
}
