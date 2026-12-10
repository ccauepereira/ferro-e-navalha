package br.com.ferroenavalha.agendamento.controller;

import br.com.ferroenavalha.agendamento.application.AgendamentoService;
import br.com.ferroenavalha.agendamento.application.FiltroAgendamento;
import br.com.ferroenavalha.agendamento.domain.ModalidadeAtendimento;
import br.com.ferroenavalha.agendamento.domain.StatusAgendamento;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping(value = {"/api/agendamentos"})
public class AgendamentoController {
    private final AgendamentoService agendamentoService;

    public AgendamentoController(AgendamentoService agendamentoService) {
        this.agendamentoService = agendamentoService;
    }

    @GetMapping
    public List<AgendamentoResponse> listar(@RequestParam(required = false) LocalDate data,
            @RequestParam(required = false) StatusAgendamento status,
            @RequestParam(required = false) ModalidadeAtendimento modalidade,
            @RequestParam(required = false) String profissionalId, @RequestParam(required = false) String busca) {
        FiltroAgendamento filtro =
                new FiltroAgendamento(data, status, modalidade, profissionalId, busca);
        return this.agendamentoService.listar(filtro).stream()
                .map(AgendamentoResponse::de)
                .toList();
    }

    @GetMapping(value = {"/{id}"})
    public AgendamentoResponse buscarPorId(@PathVariable String id) {
        return AgendamentoResponse.de(this.agendamentoService.buscarPorId(id));
    }

    @PostMapping
    public ResponseEntity<AgendamentoResponse> criar(@Valid @RequestBody AgendamentoRequest requisicao) {
        AgendamentoResponse resposta =
                AgendamentoResponse.de(this.agendamentoService.criar(requisicao.paraComando()));
        return ResponseEntity.status(HttpStatus.CREATED).body(resposta);
    }

    @PutMapping(value = {"/{id}"})
    public AgendamentoResponse atualizar(@PathVariable String id, @Valid @RequestBody AgendamentoRequest requisicao) {
        return AgendamentoResponse.de(this.agendamentoService.atualizar(id, requisicao.paraComando()));
    }

    @PatchMapping(value = {"/{id}/status"})
    public AgendamentoResponse alterarStatus(@PathVariable String id,
            @Valid @RequestBody AtualizarStatusRequest requisicao) {
        return AgendamentoResponse.de(this.agendamentoService.alterarStatus(id, requisicao.status()));
    }

    @DeleteMapping(value = {"/{id}"})
    public ResponseEntity<Void> excluir(@PathVariable String id) {
        this.agendamentoService.excluir(id);
        return ResponseEntity.noContent().build();
    }
}
