package br.com.ferroenavalha.compartilhado.domain;

import java.time.LocalTime;

public final class RegraExpediente {

    public static final LocalTime ABERTURA = LocalTime.of(9, 0);
    public static final LocalTime FECHAMENTO = LocalTime.of(21, 0);

    public static final int NOME_MAX = 100;
    public static final int TELEFONE_MAX = 24;
    public static final int EMAIL_MAX = 120;
    public static final int OBSERVACOES_AGENDAMENTO_MAX = 500;
    public static final int OBSERVACOES_CLIENTE_MAX = 200;
    public static final int ESPECIALIDADE_MAX = 100;
    public static final int DISPONIBILIDADE_MAX = 100;

    public static final int VAGAS_MIN = 1;
    public static final int VAGAS_MAX = 5;
    public static final int PRIORIDADE_MIN = 0;
    public static final int PRIORIDADE_MAX = 5;

    public static final int DURACAO_MIN_SERVICO = 5;
    public static final int DURACAO_MAX_SERVICO = 480;
    public static final int DURACAO_MIN_ADICIONAL = 0;
    public static final int DURACAO_MAX_ADICIONAL = 180;

    public static final String DISPONIBILIDADE_PADRAO = "Seg a Sáb · 09h às 21h";

    private RegraExpediente() {
    }
}
