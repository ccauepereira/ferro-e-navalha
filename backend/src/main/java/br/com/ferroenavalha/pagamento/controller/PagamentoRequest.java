package br.com.ferroenavalha.pagamento.controller;

import br.com.ferroenavalha.pagamento.domain.FormaPagamento;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record PagamentoRequest(@NotBlank String agendamentoId, @NotNull FormaPagamento formaPagamento) {
}
