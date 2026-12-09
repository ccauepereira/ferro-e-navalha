package br.com.ferroenavalha.financeiro.application;

import br.com.ferroenavalha.agendamento.domain.Agendamento;
import br.com.ferroenavalha.agendamento.repository.AgendamentoRepository;
import br.com.ferroenavalha.compartilhado.domain.ValidacaoException;
import br.com.ferroenavalha.financeiro.domain.CalculadoraFinanceira;
import br.com.ferroenavalha.financeiro.domain.ResumoFinanceiro;
import br.com.ferroenavalha.pagamento.domain.Pagamento;
import br.com.ferroenavalha.pagamento.repository.PagamentoRepository;
import java.time.LocalDate;
import java.util.List;
import java.util.Objects;
import org.springframework.stereotype.Service;

@Service
public class FinanceiroService {

    private final AgendamentoRepository agendamentoRepository;
    private final PagamentoRepository pagamentoRepository;
    private final CalculadoraFinanceira calculadoraFinanceira;

    public FinanceiroService(
            AgendamentoRepository agendamentoRepository,
            PagamentoRepository pagamentoRepository,
            CalculadoraFinanceira calculadoraFinanceira) {
        this.agendamentoRepository = Objects.requireNonNull(agendamentoRepository);
        this.pagamentoRepository = Objects.requireNonNull(pagamentoRepository);
        this.calculadoraFinanceira = Objects.requireNonNull(calculadoraFinanceira);
    }

    public ResumoFinanceiro obterResumo(LocalDate dataInicio, LocalDate dataFim) {
        if (dataInicio != null && dataFim != null && dataInicio.isAfter(dataFim)) {
            throw new ValidacaoException("dataInicio", "A data inicial não pode ser posterior à data final.");
        }

        List<Agendamento> agendamentosNoPeriodo = agendamentoRepository.listarTodos().stream()
                .filter(item -> dataInicio == null || !item.data().isBefore(dataInicio))
                .filter(item -> dataFim == null || !item.data().isAfter(dataFim))
                .toList();

        List<Pagamento> pagamentos = pagamentoRepository.listarTodos();
        return calculadoraFinanceira.calcularResumo(agendamentosNoPeriodo, pagamentos);
    }
}
