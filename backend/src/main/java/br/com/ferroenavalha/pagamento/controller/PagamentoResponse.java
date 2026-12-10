package br.com.ferroenavalha.pagamento.controller;

import br.com.ferroenavalha.pagamento.domain.Pagamento;

import java.time.Instant;

public record PagamentoResponse(String id, String agendamentoId, String formaPagamento, long valorCentavos,
        Instant registradoEm) {
    public static PagamentoResponse de(Pagamento pagamento) {
        return new PagamentoResponse(
                pagamento.id(),
                pagamento.agendamentoId(),
                pagamento.formaPagamento().name(),
                pagamento.valor().centavos(),
                pagamento.registradoEm());
    }
}
