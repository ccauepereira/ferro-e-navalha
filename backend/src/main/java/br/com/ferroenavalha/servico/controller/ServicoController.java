package br.com.ferroenavalha.servico.controller;

import br.com.ferroenavalha.servico.application.ServicoService;
import br.com.ferroenavalha.servico.domain.Servico;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping(value = {"/api/servicos"})
public class ServicoController {
    private final ServicoService servicoService;

    public ServicoController(ServicoService servicoService) {
        this.servicoService = servicoService;
    }

    @GetMapping
    public List<ServicoResponse> listar(@RequestParam(required = false) Boolean ativo,
            @RequestParam(required = false) String busca) {
        return this.servicoService.listar(ativo, busca).stream().map(ServicoResponse::de).toList();
    }

    @PostMapping
    public ResponseEntity<ServicoResponse> criar(@Valid @RequestBody ServicoCreateRequest requisicao) {
        Servico servico =
                this.servicoService.criar(
                        requisicao.nome(),
                        requisicao.categoria(),
                        requisicao.precoCentavos(),
                        requisicao.duracaoMinutos());
        return ResponseEntity.status(HttpStatus.CREATED).body(ServicoResponse.de(servico));
    }

    @PutMapping(value = {"/{id}"})
    public ServicoResponse atualizar(@PathVariable String id, @Valid @RequestBody ServicoUpdateRequest requisicao) {
        Servico servico =
                this.servicoService.atualizar(
                        id,
                        requisicao.nome(),
                        requisicao.categoria(),
                        requisicao.precoCentavos(),
                        requisicao.duracaoMinutos(),
                        requisicao.ativo());
        return ServicoResponse.de(servico);
    }
}
