package br.com.ferroenavalha.profissional.controller;

import br.com.ferroenavalha.profissional.application.ProfissionalService;
import br.com.ferroenavalha.profissional.domain.Profissional;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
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
@RequestMapping(value = {"/api/profissionais"})
public class ProfissionalController {
    private final ProfissionalService profissionalService;

    public ProfissionalController(ProfissionalService profissionalService) {
        this.profissionalService = profissionalService;
    }

    @GetMapping
    public List<ProfissionalResponse> listar(@RequestParam(required = false) Boolean ativo) {
        return this.profissionalService.listar(ativo).stream()
                .map(ProfissionalResponse::de)
                .toList();
    }

    @PostMapping
    public ResponseEntity<ProfissionalResponse> criar(@Valid @RequestBody ProfissionalCreateRequest requisicao) {
        Profissional profissional =
                this.profissionalService.criar(
                        requisicao.nome(),
                        requisicao.especialidade(),
                        requisicao.categoria(),
                        requisicao.disponibilidade());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ProfissionalResponse.de(profissional));
    }

    @PutMapping(value = {"/{id}"})
    public ProfissionalResponse atualizar(@PathVariable String id,
            @Valid @RequestBody ProfissionalUpdateRequest requisicao) {
        Profissional profissional =
                this.profissionalService.atualizar(
                        id,
                        requisicao.nome(),
                        requisicao.especialidade(),
                        requisicao.categoria(),
                        requisicao.disponibilidade(),
                        requisicao.ativo());
        return ProfissionalResponse.de(profissional);
    }

    @DeleteMapping(value = {"/{id}"})
    public ResponseEntity<Void> excluir(@PathVariable String id) {
        this.profissionalService.excluir(id);
        return ResponseEntity.noContent().build();
    }
}
