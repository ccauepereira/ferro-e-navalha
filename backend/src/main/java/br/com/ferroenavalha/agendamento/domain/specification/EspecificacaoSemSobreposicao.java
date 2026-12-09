package br.com.ferroenavalha.agendamento.domain.specification;

import br.com.ferroenavalha.agendamento.domain.Agendamento;
import br.com.ferroenavalha.agendamento.domain.StatusAgendamento;
import br.com.ferroenavalha.compartilhado.domain.CodigoErro;
import br.com.ferroenavalha.compartilhado.domain.ConflitoNegocioException;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Objects;

public final class EspecificacaoSemSobreposicao implements EspecificacaoDisponibilidade {

    private static final DateTimeFormatter FORMATO_HORA = DateTimeFormatter.ofPattern("HH:mm");

    @Override
    public void validar(Agendamento candidato, List<Agendamento> existentes) {
        if (candidato.status() == StatusAgendamento.CANCELADO) {
            return;
        }
        for (Agendamento outro : existentes) {
            if (deveIgnorar(candidato, outro)) {
                continue;
            }
            if (!candidato.intervaloHorario().sobrepoe(outro.intervaloHorario())) {
                continue;
            }
            if (mesmoRecursoAgenda(candidato, outro)) {
                String inicioOutro = outro.horario().format(FORMATO_HORA);
                String fimOutro = outro.intervaloHorario().horarioFim().format(FORMATO_HORA);
                String mensagem = candidato.profissionalId() != null
                        ? "Conflito de horário: o profissional selecionado já possui atendimento das "
                                + inicioOutro + " às " + fimOutro + "."
                        : "Conflito de horário: já existe atendimento sem profissional definido às "
                                + inicioOutro + ". Selecione outro horário ou atribua um profissional livre.";
                throw new ConflitoNegocioException(CodigoErro.CONFLITO_HORARIO, "horario", mensagem);
            }
        }
    }

    private static boolean deveIgnorar(Agendamento candidato, Agendamento outro) {
        return outro.id().equals(candidato.id())
                || outro.status() == StatusAgendamento.CANCELADO
                || !outro.data().equals(candidato.data());
    }

    private static boolean mesmoRecursoAgenda(Agendamento candidato, Agendamento outro) {
        if (candidato.profissionalId() != null && outro.profissionalId() != null) {
            return Objects.equals(candidato.profissionalId(), outro.profissionalId());
        }
        return candidato.profissionalId() == null && outro.profissionalId() == null;
    }
}
