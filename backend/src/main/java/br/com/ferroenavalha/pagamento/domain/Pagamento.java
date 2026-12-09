package br.com.ferroenavalha.pagamento.domain;

import br.com.ferroenavalha.agendamento.domain.Agendamento;
import br.com.ferroenavalha.agendamento.domain.StatusAgendamento;
import br.com.ferroenavalha.compartilhado.domain.CodigoErro;
import br.com.ferroenavalha.compartilhado.domain.ConflitoNegocioException;
import br.com.ferroenavalha.compartilhado.domain.Dinheiro;
import br.com.ferroenavalha.compartilhado.domain.ValidacaoException;
import java.time.Instant;
import java.util.Objects;
import java.util.UUID;

public final class Pagamento {

    private final String id;
    private final String agendamentoId;
    private final FormaPagamento formaPagamento;
    private final Dinheiro valor;
    private final Instant registradoEm;

    private Pagamento(
            String id,
            String agendamentoId,
            FormaPagamento formaPagamento,
            Dinheiro valor,
            Instant registradoEm) {
        this.id = Objects.requireNonNull(id, "ID do pagamento é obrigatório.");
        this.agendamentoId = Objects.requireNonNull(agendamentoId, "ID do agendamento é obrigatório.");
        this.formaPagamento = validarForma(formaPagamento);
        this.valor = Objects.requireNonNull(valor, "Valor do pagamento é obrigatório.");
        this.registradoEm = Objects.requireNonNull(registradoEm, "Data de registro é obrigatória.");
    }

    public static Pagamento registrarPara(Agendamento agendamento, FormaPagamento formaPagamento) {
        Objects.requireNonNull(agendamento, "O agendamento é obrigatório para registrar pagamento.");
        validarForma(formaPagamento);
        if (agendamento.status() != StatusAgendamento.ATENDIDO) {
            throw new ConflitoNegocioException(
                    CodigoErro.INTEGRIDADE,
                    "Somente atendimentos concluídos podem receber registro de pagamento."
            );
        }
        return new Pagamento(
                UUID.randomUUID().toString(),
                agendamento.id(),
                formaPagamento,
                agendamento.valor(),
                Instant.now()
        );
    }

    public Pagamento copiar() {
        return new Pagamento(id, agendamentoId, formaPagamento, valor, registradoEm);
    }

    public String id() {
        return id;
    }

    public String agendamentoId() {
        return agendamentoId;
    }

    public FormaPagamento formaPagamento() {
        return formaPagamento;
    }

    public Dinheiro valor() {
        return valor;
    }

    public Instant registradoEm() {
        return registradoEm;
    }

    private static FormaPagamento validarForma(FormaPagamento forma) {
        if (forma == null) {
            throw new ValidacaoException("formaPagamento", "Selecione uma forma de pagamento válida.");
        }
        return forma;
    }
}
