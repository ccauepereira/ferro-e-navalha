package br.com.ferroenavalha.agendamento.domain.specification;

import br.com.ferroenavalha.agendamento.domain.Agendamento;
import br.com.ferroenavalha.agendamento.domain.StatusAgendamento;
import br.com.ferroenavalha.compartilhado.domain.CodigoErro;
import br.com.ferroenavalha.compartilhado.domain.ConflitoNegocioException;
import br.com.ferroenavalha.compartilhado.domain.RegraExpediente;
import java.time.format.DateTimeFormatter;
import java.util.List;

public final class EspecificacaoDentroDoExpediente implements EspecificacaoDisponibilidade {

    private static final DateTimeFormatter FORMATO_HORA = DateTimeFormatter.ofPattern("HH:mm");

    @Override
    public void validar(Agendamento candidato, List<Agendamento> existentes) {
        if (candidato.status() == StatusAgendamento.CANCELADO) {
            return;
        }
        boolean dentro = candidato.intervaloHorario()
                .estaDentroDoExpediente(RegraExpediente.ABERTURA, RegraExpediente.FECHAMENTO);
        if (!dentro) {
            throw new ConflitoNegocioException(
                    CodigoErro.FORA_EXPEDIENTE,
                    "horario",
                    "O atendimento deve ocorrer integralmente entre "
                            + RegraExpediente.ABERTURA.format(FORMATO_HORA)
                            + " e "
                            + RegraExpediente.FECHAMENTO.format(FORMATO_HORA)
                            + "."
            );
        }
    }
}
