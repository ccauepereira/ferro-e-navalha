package br.com.ferroenavalha.servico.controller;

import br.com.ferroenavalha.servico.domain.CategoriaServico;
import br.com.ferroenavalha.servico.domain.Servico;

public record ServicoResponse(String id, String nome, CategoriaServico categoria, long precoCentavos,
        int duracaoMinutos, boolean ativo) {
    public static ServicoResponse de(Servico servico) {
        return new ServicoResponse(
                servico.id(),
                servico.nome(),
                servico.categoria(),
                servico.preco().centavos(),
                servico.duracao().minutos(),
                servico.ativo());
    }
}
