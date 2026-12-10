package br.com.ferroenavalha.cliente.controller;

import br.com.ferroenavalha.cliente.domain.Cliente;

public record ClienteResponse(String id, String nome, String telefone, String email,
        String observacoes, long criadoEm) {
    public static ClienteResponse de(Cliente cliente) {
        return new ClienteResponse(
                cliente.id(),
                cliente.nome(),
                cliente.telefone().valor(),
                cliente.email().valor(),
                cliente.observacoes(),
                cliente.criadoEm());
    }
}
