package br.com.ferroenavalha.agendamento.domain;

import br.com.ferroenavalha.compartilhado.domain.Dinheiro;
import br.com.ferroenavalha.compartilhado.domain.Duracao;
import br.com.ferroenavalha.servico.domain.Adicional;
import java.util.Objects;

public record SnapshotAdicional(
        String id,
        String nome,
        Dinheiro preco,
        Duracao duracao) {

    public SnapshotAdicional {
        Objects.requireNonNull(id, "ID do adicional no snapshot é obrigatório.");
        Objects.requireNonNull(nome, "Nome do adicional no snapshot é obrigatório.");
        Objects.requireNonNull(preco, "Preço do adicional no snapshot é obrigatório.");
        Objects.requireNonNull(duracao, "Duração do adicional no snapshot é obrigatória.");
    }

    public static SnapshotAdicional de(Adicional adicional) {
        Objects.requireNonNull(adicional, "Adicional não pode ser nulo.");
        return new SnapshotAdicional(
                adicional.id(),
                adicional.nome(),
                adicional.preco(),
                adicional.duracao()
        );
    }
}
