package br.com.ferroenavalha.servico.controller;

import br.com.ferroenavalha.servico.application.AdicionalService;
import jakarta.validation.Valid;
import java.util.List;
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

@RestController
@RequestMapping("/api/adicionais")
public class AdicionalController {

    private final AdicionalService adicionalService;

    public AdicionalController(AdicionalService adicionalService) {
        this.adicionalService = adicionalService;
    }

    @GetMapping
    public List<AdicionalResponse> listar(@RequestParam(required = false) Boolean ativo) {
        return adicionalService.listar(ativo).stream().map(AdicionalResponse::de).toList();
    }

    @PostMapping
    public ResponseEntity<AdicionalResponse> criar(@Valid @RequestBody AdicionalCreateRequest requisicao) {
        var adicional = adicionalService.criar(requisicao.nome(), requisicao.precoCentavos(),
                requisicao.duracaoMinutos());
        return ResponseEntity.status(HttpStatus.CREATED).body(AdicionalResponse.de(adicional));
    }

    @PutMapping("/{id}")
    public AdicionalResponse atualizar(@PathVariable String id, @Valid @RequestBody AdicionalUpdateRequest requisicao) {
        var adicional = adicionalService.atualizar(id, requisicao.nome(), requisicao.precoCentavos(),
                requisicao.duracaoMinutos(), requisicao.ativo());
        return AdicionalResponse.de(adicional);
    }
}
