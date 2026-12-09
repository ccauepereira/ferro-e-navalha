package br.com.ferroenavalha.financeiro.domain;

import br.com.ferroenavalha.agendamento.domain.Agendamento;
import br.com.ferroenavalha.agendamento.domain.StatusAgendamento;
import br.com.ferroenavalha.compartilhado.domain.Dinheiro;
import br.com.ferroenavalha.pagamento.domain.Pagamento;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

public final class CalculadoraFinanceira {

    public ResumoFinanceiro calcularResumo(List<Agendamento> agendamentosNoPeriodo, List<Pagamento> pagamentos) {
        Map<String, Pagamento> pagamentosPorAgendamento = new HashMap<>();
        for (Pagamento pagamento : pagamentos) {
            pagamentosPorAgendamento.put(pagamento.agendamentoId(), pagamento);
        }

        Dinheiro previsto = Dinheiro.ZERO;
        Dinheiro recebido = Dinheiro.ZERO;
        Dinheiro pendente = Dinheiro.ZERO;
        Dinheiro totalAtendidos = Dinheiro.ZERO;
        int quantidadePagos = 0;
        int quantidadeAtendidos = 0;

        for (Agendamento item : agendamentosNoPeriodo) {
            if (item.status() == StatusAgendamento.AGENDADO) {
                previsto = previsto.somar(item.valor());
            } else if (item.status() == StatusAgendamento.ATENDIDO) {
                quantidadeAtendidos++;
                totalAtendidos = totalAtendidos.somar(item.valor());
                Pagamento pagamento = pagamentosPorAgendamento.get(item.id());
                if (pagamento != null) {
                    quantidadePagos++;
                    recebido = recebido.somar(pagamento.valor());
                } else {
                    pendente = pendente.somar(item.valor());
                }
            }
        }

        Dinheiro ticketMedio = Dinheiro.ZERO;
        if (quantidadePagos > 0) {
            ticketMedio = recebido.dividirArredondado(quantidadePagos);
        } else if (quantidadeAtendidos > 0) {
            ticketMedio = totalAtendidos.dividirArredondado(quantidadeAtendidos);
        }

        return new ResumoFinanceiro(previsto, recebido, pendente, ticketMedio, quantidadePagos);
    }
}
