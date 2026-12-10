package br.com.ferroenavalha.agendamento.controller;

import br.com.ferroenavalha.agendamento.application.ComandoAgendamento;
import br.com.ferroenavalha.agendamento.domain.DadosAgendamento;
import br.com.ferroenavalha.agendamento.domain.ModalidadeAtendimento;
import br.com.ferroenavalha.profissional.domain.CategoriaProfissional;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import org.hibernate.validator.constraints.UniqueElements;
import org.springframework.format.annotation.DateTimeFormat;
import com.fasterxml.jackson.annotation.JsonFormat;

public record AgendamentoRequest(String clienteId,
        @NotBlank @Size(max = 100) String clienteNome,
        @Size(max = 24) String telefone,
        @NotBlank String servicoId,
        @NotNull CategoriaProfissional categoriaProfissional,
        String profissionalId,
        @UniqueElements List<@NotBlank String> adicionaisIds,
        @NotNull @Min(1) @Max(5) Integer quantidade,
        @NotNull @Min(0) @Max(5) Integer prioridade,
        @NotNull ModalidadeAtendimento modalidade,
        @NotNull @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate data,
        @NotNull @JsonFormat(pattern = "HH:mm") LocalTime horario,
        @Size(max = 500) String observacoes) {

    public AgendamentoRequest(String clienteId, String clienteNome, String telefone, String servicoId,
            CategoriaProfissional categoriaProfissional, String profissionalId, List<String> adicionaisIds,
            Integer quantidade, Integer prioridade, ModalidadeAtendimento modalidade, LocalDate data,
            LocalTime horario, String observacoes) {
        this.clienteId = clienteId;
        this.clienteNome = clienteNome;
        this.telefone = telefone;
        this.servicoId = servicoId;
        this.categoriaProfissional = categoriaProfissional;
        this.profissionalId = profissionalId;
        this.adicionaisIds = adicionaisIds == null ? List.of() : List.copyOf(adicionaisIds);
        this.quantidade = quantidade;
        this.prioridade = prioridade;
        this.modalidade = modalidade;
        this.data = data;
        this.horario = horario;
        this.observacoes = observacoes;
    }

    public ComandoAgendamento paraComando() {
        DadosAgendamento dados = new DadosAgendamento(
                clienteId, clienteNome, telefone, categoriaProfissional, quantidade, prioridade,
                modalidade, data, horario, observacoes
        );
        return new ComandoAgendamento(dados, servicoId, profissionalId, adicionaisIds);
    }
}
