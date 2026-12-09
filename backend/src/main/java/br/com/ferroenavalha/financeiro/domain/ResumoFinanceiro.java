package br.com.ferroenavalha.financeiro.domain;

import br.com.ferroenavalha.compartilhado.domain.Dinheiro;
import java.util.Objects;

public record ResumoFinanceiro(
        Dinheiro previsto,
        Dinheiro recebido,
        Dinheiro pendente,
        Dinheiro ticketMedio,
        int quantidadePagamentos) {

    public ResumoFinanceiro {
        Objects.requireNonNull(previsto, "Valor previsto é obrigatório.");
        Objects.requireNonNull(recebido, "Valor recebido é obrigatório.");
        Objects.requireNonNull(pendente, "Valor pendente é obrigatório.");
        Objects.requireNonNull(ticketMedio, "Ticket médio é obrigatório.");
        if (quantidadePagamentos < 0) {
            throw new IllegalArgumentException("A quantidade de pagamentos não pode ser negativa.");
        }
    }
}
