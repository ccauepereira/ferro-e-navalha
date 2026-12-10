package br.com.ferroenavalha.profissional.application;

import br.com.ferroenavalha.compartilhado.application.SincronizadorOperacoes;
import br.com.ferroenavalha.compartilhado.domain.CodigoErro;
import br.com.ferroenavalha.compartilhado.domain.ConflitoNegocioException;
import br.com.ferroenavalha.compartilhado.domain.RecursoNaoEncontradoException;
import br.com.ferroenavalha.profissional.domain.CategoriaProfissional;
import br.com.ferroenavalha.profissional.domain.Profissional;
import br.com.ferroenavalha.profissional.repository.ProfissionalRepository;

import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Objects;

@Service
public class ProfissionalService {
    private static final String MSG_NAO_ENCONTRADO = "Profissional não encontrado.";
    private final ProfissionalRepository profissionalRepository;
    private final VerificadorVinculosProfissional verificadorVinculos;
    private final SincronizadorOperacoes sincronizador;

    public ProfissionalService(ProfissionalRepository profissionalRepository,
            VerificadorVinculosProfissional verificadorVinculos, SincronizadorOperacoes sincronizador) {
        this.profissionalRepository = Objects.requireNonNull(profissionalRepository);
        this.verificadorVinculos = Objects.requireNonNull(verificadorVinculos);
        this.sincronizador = Objects.requireNonNull(sincronizador);
    }

    public List<Profissional> listar(Boolean ativo) {
        return this.profissionalRepository.listarTodos().stream()
                .filter(prof -> ativo == null || prof.ativo() == ativo.booleanValue())
                .toList();
    }

    public Profissional criar(String nome, String especialidade, CategoriaProfissional categoria,
            String disponibilidade) {
        Profissional novo = Profissional.criar(nome, especialidade, categoria, disponibilidade);
        return this.profissionalRepository.inserir(novo);
    }

    public Profissional atualizar(String id, String nome, String especialidade, CategoriaProfissional categoria,
            String disponibilidade, boolean ativo) {
        return this.sincronizador.executar(
                () -> {
                    Profissional existente =
                            this.profissionalRepository
                                    .buscarPorId(id)
                                    .orElseThrow(
                                            () ->
                                                    new RecursoNaoEncontradoException(
                                                            MSG_NAO_ENCONTRADO));
                    boolean categoriaAlterada = existente.mudouCategoria(categoria);
                    boolean possuiPendencias = categoriaAlterada
                            && this.verificadorVinculos.possuiAgendamentosPendentesParaProfissional(id);
                    if (possuiPendencias) {
                        throw new ConflitoNegocioException(
                                CodigoErro.INTEGRIDADE,
                                "Há agendamentos pendentes vinculados a este profissional."
                                    + " Reagende-os antes de alterar a categoria.");
                    }
                    existente.atualizar(nome, especialidade, categoria, disponibilidade, ativo);
                    return this.profissionalRepository.atualizar(existente);
                });
    }

    public void excluir(String id) {
        this.sincronizador.executar(
                () -> {
                    if (this.profissionalRepository.buscarPorId(id).isEmpty()) {
                        throw new RecursoNaoEncontradoException(MSG_NAO_ENCONTRADO);
                    }
                    if (this.verificadorVinculos.possuiAgendamentosParaProfissional(id)) {
                        throw new ConflitoNegocioException(
                                CodigoErro.INTEGRIDADE,
                                "Não é possível excluir este profissional porque existem"
                                    + " agendamentos vinculados. Utilize desativação.");
                    }
                    this.profissionalRepository.excluirPorId(id);
                });
    }
}
