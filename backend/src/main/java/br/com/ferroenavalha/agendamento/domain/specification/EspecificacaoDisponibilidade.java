package br.com.ferroenavalha.agendamento.domain.specification;

import br.com.ferroenavalha.agendamento.domain.Agendamento;
import java.util.List;

public interface EspecificacaoDisponibilidade {

    void validar(Agendamento candidato, List<Agendamento> existentes);
}
