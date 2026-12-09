package br.com.ferroenavalha.configuracao;

import br.com.ferroenavalha.agendamento.domain.FabricaAgendamento;
import br.com.ferroenavalha.agendamento.domain.specification.EspecificacaoDentroDoExpediente;
import br.com.ferroenavalha.agendamento.domain.specification.EspecificacaoDisponibilidade;
import br.com.ferroenavalha.agendamento.domain.specification.EspecificacaoSemSobreposicao;
import br.com.ferroenavalha.agendamento.domain.strategy.PoliticaCalculoAgendamento;
import br.com.ferroenavalha.agendamento.domain.strategy.PoliticaCalculoPadraoBarbearia;
import br.com.ferroenavalha.financeiro.domain.CalculadoraFinanceira;
import java.time.Clock;
import java.util.List;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class ConfiguracaoDominio {

    @Bean
    public Clock relogioSistema() {
        return Clock.systemDefaultZone();
    }

    @Bean
    public PoliticaCalculoAgendamento politicaCalculoAgendamento() {
        return new PoliticaCalculoPadraoBarbearia();
    }

    @Bean
    public FabricaAgendamento fabricaAgendamento(PoliticaCalculoAgendamento politicaCalculo) {
        return new FabricaAgendamento(politicaCalculo);
    }

    @Bean
    public List<EspecificacaoDisponibilidade> especificacoesDisponibilidade() {
        return List.of(
                new EspecificacaoDentroDoExpediente(),
                new EspecificacaoSemSobreposicao()
        );
    }

    @Bean
    public CalculadoraFinanceira calculadoraFinanceira() {
        return new CalculadoraFinanceira();
    }
}
