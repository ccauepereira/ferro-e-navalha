package br.com.ferroenavalha.pagamento.application;

import br.com.ferroenavalha.agendamento.domain.Agendamento;
import br.com.ferroenavalha.agendamento.repository.AgendamentoRepository;
import br.com.ferroenavalha.compartilhado.application.SincronizadorOperacoes;
import br.com.ferroenavalha.compartilhado.domain.CodigoErro;
import br.com.ferroenavalha.compartilhado.domain.ConflitoNegocioException;
import br.com.ferroenavalha.compartilhado.domain.RecursoNaoEncontradoException;
import br.com.ferroenavalha.pagamento.domain.FormaPagamento;
import br.com.ferroenavalha.pagamento.domain.Pagamento;
import br.com.ferroenavalha.pagamento.repository.PagamentoRepository;
import java.util.List;
import java.util.Objects;
import org.springframework.stereotype.Service;

@Service
public class PagamentoService {

    private final PagamentoRepository pagamentoRepository;
    private final AgendamentoRepository agendamentoRepository;
    private final SincronizadorOperacoes sincronizador;

    public PagamentoService(
            PagamentoRepository pagamentoRepository,
            AgendamentoRepository agendamentoRepository,
            SincronizadorOperacoes sincronizador) {
        this.pagamentoRepository = Objects.requireNonNull(pagamentoRepository);
        this.agendamentoRepository = Objects.requireNonNull(agendamentoRepository);
        this.sincronizador = Objects.requireNonNull(sincronizador);
    }

    public List<Pagamento> listar(FormaPagamento formaPagamento) {
        return pagamentoRepository.listarTodos().stream()
                .filter(pag -> formaPagamento == null || pag.formaPagamento() == formaPagamento)
                .toList();
    }

    public Pagamento registrar(String agendamentoId, FormaPagamento formaPagamento) {
        return sincronizador.executar(() -> {
            Agendamento agendamento = agendamentoRepository.buscarPorId(agendamentoId)
                    .orElseThrow(() -> new RecursoNaoEncontradoException("Agendamento não encontrado."));
            if (pagamentoRepository.existePorAgendamentoId(agendamentoId)) {
                throw new ConflitoNegocioException(
                        CodigoErro.CONFLITO,
                        "Este atendimento já possui um pagamento registrado."
                );
            }
            Pagamento pagamento = Pagamento.registrarPara(agendamento, formaPagamento);
            return pagamentoRepository.inserir(pagamento);
        });
    }

    public void estornar(String pagamentoId) {
        sincronizador.executar(() -> pagamentoRepository.excluirPorId(pagamentoId));
    }
}
