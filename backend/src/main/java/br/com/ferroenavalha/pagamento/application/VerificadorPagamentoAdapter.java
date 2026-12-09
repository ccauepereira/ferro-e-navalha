package br.com.ferroenavalha.pagamento.application;

import br.com.ferroenavalha.agendamento.application.VerificadorPagamentoAgendamento;
import br.com.ferroenavalha.pagamento.repository.PagamentoRepository;
import java.util.Objects;
import org.springframework.stereotype.Component;

@Component
public class VerificadorPagamentoAdapter implements VerificadorPagamentoAgendamento {

    private final PagamentoRepository pagamentoRepository;

    public VerificadorPagamentoAdapter(PagamentoRepository pagamentoRepository) {
        this.pagamentoRepository = Objects.requireNonNull(pagamentoRepository);
    }

    @Override
    public boolean possuiPagamentoAtivo(String agendamentoId) {
        return pagamentoRepository.existePorAgendamentoId(agendamentoId);
    }
}
