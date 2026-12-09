package br.com.ferroenavalha.agendamento.application;

import br.com.ferroenavalha.agendamento.domain.DadosAgendamento;
import java.util.List;
import java.util.Objects;

public record ComandoAgendamento(
        DadosAgendamento dados,
        String servicoId,
        String profissionalId,
        List<String> adicionaisIds) {

    public ComandoAgendamento(
            DadosAgendamento dados,
            String servicoId,
            String profissionalId,
            List<String> adicionaisIds) {
        this.dados = Objects.requireNonNull(dados, "Os dados do agendamento são obrigatórios.");
        this.servicoId = servicoId;
        this.profissionalId = profissionalId;
        this.adicionaisIds = adicionaisIds == null ? List.of() : List.copyOf(adicionaisIds);
    }
}
