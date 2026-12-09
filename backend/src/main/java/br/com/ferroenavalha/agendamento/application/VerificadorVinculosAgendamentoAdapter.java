package br.com.ferroenavalha.agendamento.application;

import br.com.ferroenavalha.agendamento.repository.AgendamentoRepository;
import br.com.ferroenavalha.cliente.application.VerificadorVinculosCliente;
import br.com.ferroenavalha.profissional.application.VerificadorVinculosProfissional;
import java.util.Objects;
import org.springframework.stereotype.Component;

@Component
public class VerificadorVinculosAgendamentoAdapter
        implements VerificadorVinculosCliente, VerificadorVinculosProfissional {

    private final AgendamentoRepository agendamentoRepository;

    public VerificadorVinculosAgendamentoAdapter(AgendamentoRepository agendamentoRepository) {
        this.agendamentoRepository = Objects.requireNonNull(agendamentoRepository);
    }

    @Override
    public boolean possuiAgendamentosParaCliente(String clienteId) {
        return agendamentoRepository.existeVinculoComCliente(clienteId);
    }

    @Override
    public boolean possuiAgendamentosParaProfissional(String profissionalId) {
        return agendamentoRepository.existeVinculoComProfissional(profissionalId);
    }

    @Override
    public boolean possuiAgendamentosPendentesParaProfissional(String profissionalId) {
        return agendamentoRepository.existeAgendadoParaProfissional(profissionalId);
    }
}
