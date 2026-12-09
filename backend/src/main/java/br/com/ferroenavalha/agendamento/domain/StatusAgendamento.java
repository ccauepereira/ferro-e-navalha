package br.com.ferroenavalha.agendamento.domain;

import br.com.ferroenavalha.compartilhado.domain.CodigoErro;
import br.com.ferroenavalha.compartilhado.domain.ConflitoNegocioException;
import br.com.ferroenavalha.compartilhado.domain.ValidacaoException;

public enum StatusAgendamento {
    AGENDADO,
    ATENDIDO,
    CANCELADO;

    public void validarTransicaoPara(StatusAgendamento destino, boolean possuiPagamento) {
        if (destino == null) {
            throw new ValidacaoException("status", "Situação de agendamento inválida.");
        }
        if (possuiPagamento && destino != ATENDIDO) {
            throw new ConflitoNegocioException(
                    CodigoErro.INTEGRIDADE,
                    "Estorne o pagamento registrado antes de alterar a situação deste agendamento."
            );
        }
        if (this == CANCELADO && destino == ATENDIDO) {
            throw new ConflitoNegocioException(
                    CodigoErro.INTEGRIDADE,
                    "Reative o agendamento cancelado antes de marcá-lo como atendido."
            );
        }
    }
}
