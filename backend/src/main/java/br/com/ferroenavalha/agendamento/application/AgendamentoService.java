package br.com.ferroenavalha.agendamento.application;

import br.com.ferroenavalha.agendamento.domain.Agendamento;
import br.com.ferroenavalha.agendamento.domain.FabricaAgendamento;
import br.com.ferroenavalha.agendamento.domain.StatusAgendamento;
import br.com.ferroenavalha.agendamento.domain.specification.EspecificacaoDisponibilidade;
import br.com.ferroenavalha.agendamento.repository.AgendamentoRepository;
import br.com.ferroenavalha.cliente.repository.ClienteRepository;
import br.com.ferroenavalha.compartilhado.application.SincronizadorOperacoes;
import br.com.ferroenavalha.compartilhado.domain.CodigoErro;
import br.com.ferroenavalha.compartilhado.domain.ConflitoNegocioException;
import br.com.ferroenavalha.compartilhado.domain.RecursoNaoEncontradoException;
import br.com.ferroenavalha.compartilhado.domain.TextoNormalizado;
import br.com.ferroenavalha.profissional.domain.Profissional;
import br.com.ferroenavalha.profissional.repository.ProfissionalRepository;
import br.com.ferroenavalha.servico.domain.Adicional;
import br.com.ferroenavalha.servico.domain.Servico;
import br.com.ferroenavalha.servico.repository.AdicionalRepository;
import br.com.ferroenavalha.servico.repository.ServicoRepository;
import java.time.Clock;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Objects;
import java.util.Set;
import org.springframework.stereotype.Service;

@Service
public class AgendamentoService {

    private static final String MSG_NAO_ENCONTRADO = "Agendamento não encontrado.";

    private final AgendamentoRepository agendamentoRepository;
    private final ClienteRepository clienteRepository;
    private final ProfissionalRepository profissionalRepository;
    private final ServicoRepository servicoRepository;
    private final AdicionalRepository adicionalRepository;
    private final VerificadorPagamentoAgendamento verificadorPagamento;
    private final SincronizadorOperacoes sincronizador;
    private final FabricaAgendamento fabricaAgendamento;
    private final List<EspecificacaoDisponibilidade> especificacoesDisponibilidade;
    private final Clock clock;

    public AgendamentoService(
            AgendamentoRepository agendamentoRepository,
            ClienteRepository clienteRepository,
            ProfissionalRepository profissionalRepository,
            ServicoRepository servicoRepository,
            AdicionalRepository adicionalRepository,
            VerificadorPagamentoAgendamento verificadorPagamento,
            SincronizadorOperacoes sincronizador,
            FabricaAgendamento fabricaAgendamento,
            List<EspecificacaoDisponibilidade> especificacoesDisponibilidade,
            Clock clock) {
        this.agendamentoRepository = Objects.requireNonNull(agendamentoRepository);
        this.clienteRepository = Objects.requireNonNull(clienteRepository);
        this.profissionalRepository = Objects.requireNonNull(profissionalRepository);
        this.servicoRepository = Objects.requireNonNull(servicoRepository);
        this.adicionalRepository = Objects.requireNonNull(adicionalRepository);
        this.verificadorPagamento = Objects.requireNonNull(verificadorPagamento);
        this.sincronizador = Objects.requireNonNull(sincronizador);
        this.fabricaAgendamento = Objects.requireNonNull(fabricaAgendamento);
        this.especificacoesDisponibilidade = List.copyOf(especificacoesDisponibilidade);
        this.clock = Objects.requireNonNull(clock);
    }

    public List<Agendamento> listar(FiltroAgendamento filtro) {
        String termo = TextoNormalizado.normalizarParaBusca(filtro.busca());
        return agendamentoRepository.listarTodos().stream()
                .filter(item -> filtro.data() == null || item.data().equals(filtro.data()))
                .filter(item -> filtro.status() == null || item.status() == filtro.status())
                .filter(item -> filtro.modalidade() == null || item.modalidade() == filtro.modalidade())
                .filter(item -> filtro.profissionalId() == null || filtro.profissionalId().isBlank()
                        || Objects.equals(item.profissionalId(), filtro.profissionalId()))
                .filter(item -> item.correspondeABusca(termo))
                .toList();
    }

    public Agendamento buscarPorId(String id) {
        return agendamentoRepository.buscarPorId(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException(MSG_NAO_ENCONTRADO));
    }

    public Agendamento criar(ComandoAgendamento comando) {
        return sincronizador.executar(() -> {
            Agendamento novo = montarEValidar(comando, null);
            return agendamentoRepository.inserir(novo);
        });
    }

    public Agendamento atualizar(String id, ComandoAgendamento comando) {
        return sincronizador.executar(() -> {
            Agendamento anterior = agendamentoRepository.buscarPorId(id)
                    .orElseThrow(() -> new RecursoNaoEncontradoException(MSG_NAO_ENCONTRADO));
            if (verificadorPagamento.possuiPagamentoAtivo(id)) {
                throw new ConflitoNegocioException(
                        CodigoErro.INTEGRIDADE,
                        "Estorne o pagamento registrado antes de editar este agendamento."
                );
            }
            Agendamento atualizado = montarEValidar(comando, anterior);
            return agendamentoRepository.atualizar(atualizado);
        });
    }

    public Agendamento alterarStatus(String id, StatusAgendamento novoStatus) {
        return sincronizador.executar(() -> {
            Agendamento atual = agendamentoRepository.buscarPorId(id)
                    .orElseThrow(() -> new RecursoNaoEncontradoException(MSG_NAO_ENCONTRADO));
            boolean pago = verificadorPagamento.possuiPagamentoAtivo(id);
            atual.alterarStatus(novoStatus, pago);
            if (novoStatus == StatusAgendamento.AGENDADO) {
                validarDisponibilidade(atual);
            }
            return agendamentoRepository.atualizar(atual);
        });
    }

    public void excluir(String id) {
        sincronizador.executar(() -> {
            if (agendamentoRepository.buscarPorId(id).isEmpty()) {
                throw new RecursoNaoEncontradoException(MSG_NAO_ENCONTRADO);
            }
            if (verificadorPagamento.possuiPagamentoAtivo(id)) {
                throw new ConflitoNegocioException(
                        CodigoErro.INTEGRIDADE,
                        "Estorne o pagamento registrado antes de excluir este agendamento."
                );
            }
            agendamentoRepository.excluirPorId(id);
        });
    }

    private Agendamento montarEValidar(ComandoAgendamento comando, Agendamento anterior) {
        String clienteId = comando.dados().clienteId();
        if (clienteId != null && !clienteId.isBlank() && clienteRepository.buscarPorId(clienteId).isEmpty()) {
            throw new RecursoNaoEncontradoException(
                    "cliente-cadastrado",
                    "O cliente selecionado não foi encontrado."
            );
        }

        Servico servico = servicoRepository.buscarPorId(comando.servicoId())
                .orElseThrow(() -> new RecursoNaoEncontradoException("servico", "Serviço principal não encontrado."));

        Profissional profissional = null;
        if (comando.profissionalId() != null && !comando.profissionalId().isBlank()) {
            profissional = profissionalRepository.buscarPorId(comando.profissionalId())
                    .orElseThrow(() -> new RecursoNaoEncontradoException(
                            "barbeiro",
                            "O profissional selecionado não foi encontrado."
                    ));
        }

        List<Adicional> adicionais = resolverAdicionais(comando.adicionaisIds());
        LocalDate hoje = LocalDate.now(clock);
        Agendamento candidato = fabricaAgendamento.criar(
                comando.dados(), servico, profissional, adicionais, hoje, anterior
        );

        validarDisponibilidade(candidato);
        return candidato;
    }

    private List<Adicional> resolverAdicionais(List<String> adicionaisIds) {
        Set<String> idsUnicos = new LinkedHashSet<>(adicionaisIds);
        List<Adicional> resolvidos = new ArrayList<>(idsUnicos.size());
        for (String adicionalId : idsUnicos) {
            Adicional encontrado = adicionalRepository.buscarPorId(adicionalId)
                    .orElseThrow(() -> new RecursoNaoEncontradoException(
                            "grupo-adicionais",
                            "Cuidado extra não encontrado: " + adicionalId + "."
                    ));
            resolvidos.add(encontrado);
        }
        return resolvidos;
    }

    private void validarDisponibilidade(Agendamento candidato) {
        List<Agendamento> existentesNoDia = agendamentoRepository.listarPorData(candidato.data());
        for (EspecificacaoDisponibilidade especificacao : especificacoesDisponibilidade) {
            especificacao.validar(candidato, existentesNoDia);
        }
    }
}
