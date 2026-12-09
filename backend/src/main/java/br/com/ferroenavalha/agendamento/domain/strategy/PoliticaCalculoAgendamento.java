package br.com.ferroenavalha.agendamento.domain.strategy;

import br.com.ferroenavalha.compartilhado.domain.Dinheiro;
import br.com.ferroenavalha.compartilhado.domain.Duracao;
import br.com.ferroenavalha.profissional.domain.CategoriaProfissional;
import br.com.ferroenavalha.servico.domain.Adicional;
import br.com.ferroenavalha.servico.domain.Servico;
import java.util.List;

public interface PoliticaCalculoAgendamento {

    Dinheiro calcularValor(
            Servico servico,
            CategoriaProfissional categoria,
            List<Adicional> adicionais,
            int quantidade);

    Duracao calcularDuracao(
            Servico servico,
            List<Adicional> adicionais,
            int quantidade);
}
