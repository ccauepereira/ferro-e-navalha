package br.com.ferroenavalha.financeiro.controller;

import br.com.ferroenavalha.financeiro.domain.ResumoFinanceiro;

public record ResumoFinanceiroResponse(long previstoCentavos, long recebidoCentavos, long pendenteCentavos,
        long ticketMedioCentavos, int quantidadePagamentos) {
    public static ResumoFinanceiroResponse de(ResumoFinanceiro resumo) {
        return new ResumoFinanceiroResponse(
                resumo.previsto().centavos(),
                resumo.recebido().centavos(),
                resumo.pendente().centavos(),
                resumo.ticketMedio().centavos(),
                resumo.quantidadePagamentos());
    }
}
