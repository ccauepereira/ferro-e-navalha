package br.com.ferroenavalha.servico.controller;

import br.com.ferroenavalha.servico.domain.Adicional;

public record AdicionalResponse(String id, String nome, long precoCentavos, int duracaoMinutos, boolean ativo) {

    public static AdicionalResponse de(Adicional adicional) {
        return new AdicionalResponse(adicional.id(), adicional.nome(), adicional.preco().centavos(),
                adicional.duracao().minutos(), adicional.ativo());
    }
}
