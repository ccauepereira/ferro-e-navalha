package br.com.ferroenavalha.agendamento.domain.strategy;

import br.com.ferroenavalha.compartilhado.domain.Dinheiro;
import br.com.ferroenavalha.compartilhado.domain.Duracao;
import br.com.ferroenavalha.compartilhado.domain.RegraExpediente;
import br.com.ferroenavalha.compartilhado.domain.ValidacaoException;
import br.com.ferroenavalha.profissional.domain.CategoriaProfissional;
import br.com.ferroenavalha.servico.domain.Adicional;
import br.com.ferroenavalha.servico.domain.Servico;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;

public final class PoliticaCalculoPadraoBarbearia implements PoliticaCalculoAgendamento {

    @Override
    public Dinheiro calcularValor(
            Servico servico,
            CategoriaProfissional categoria,
            List<Adicional> adicionais,
            int quantidade) {
        Objects.requireNonNull(servico, "O serviço é obrigatório para o cálculo.");
        Objects.requireNonNull(categoria, "A categoria do profissional é obrigatória para o cálculo.");
        validarQuantidade(quantidade);

        Dinheiro somaAdicionais = Dinheiro.ZERO;
        for (Adicional adicional : deduplicar(adicionais)) {
            somaAdicionais = somaAdicionais.somar(adicional.preco());
        }

        Dinheiro unitario = servico.preco()
                .somar(categoria.adicional())
                .somar(somaAdicionais);
        return unitario.multiplicar(quantidade);
    }

    @Override
    public Duracao calcularDuracao(Servico servico, List<Adicional> adicionais, int quantidade) {
        Objects.requireNonNull(servico, "O serviço é obrigatório para o cálculo de duração.");
        validarQuantidade(quantidade);

        Duracao somaExtras = Duracao.ZERO;
        for (Adicional adicional : deduplicar(adicionais)) {
            somaExtras = somaExtras.somar(adicional.duracao());
        }

        return servico.duracao().somar(somaExtras).multiplicar(quantidade);
    }

    private static List<Adicional> deduplicar(List<Adicional> adicionais) {
        if (adicionais == null || adicionais.isEmpty()) {
            return List.of();
        }
        Map<String, Adicional> unicos = new LinkedHashMap<>();
        for (Adicional item : adicionais) {
            if (item != null) {
                unicos.putIfAbsent(item.id(), item);
            }
        }
        return List.copyOf(unicos.values());
    }

    private static void validarQuantidade(int quantidade) {
        if (quantidade < RegraExpediente.VAGAS_MIN || quantidade > RegraExpediente.VAGAS_MAX) {
            throw new ValidacaoException(
                    "quantidade",
                    "Informe de " + RegraExpediente.VAGAS_MIN + " a " + RegraExpediente.VAGAS_MAX + " vagas."
            );
        }
    }
}
