package br.com.ferroenavalha.pagamento.controller;

import br.com.ferroenavalha.pagamento.application.PagamentoService;
import br.com.ferroenavalha.pagamento.domain.FormaPagamento;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/pagamentos")
public class PagamentoController {

    private final PagamentoService pagamentoService;

    public PagamentoController(PagamentoService pagamentoService) {
        this.pagamentoService = pagamentoService;
    }

    @GetMapping
    public List<PagamentoResponse> listar(@RequestParam(required = false) FormaPagamento formaPagamento) {
        return pagamentoService.listar(formaPagamento).stream().map(PagamentoResponse::de).toList();
    }

    @PostMapping
    public ResponseEntity<PagamentoResponse> registrar(@Valid @RequestBody PagamentoRequest requisicao) {
        var pagamento = pagamentoService.registrar(requisicao.agendamentoId(), requisicao.formaPagamento());
        return ResponseEntity.status(HttpStatus.CREATED).body(PagamentoResponse.de(pagamento));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> estornar(@PathVariable String id) {
        pagamentoService.estornar(id);
        return ResponseEntity.noContent().build();
    }
}
