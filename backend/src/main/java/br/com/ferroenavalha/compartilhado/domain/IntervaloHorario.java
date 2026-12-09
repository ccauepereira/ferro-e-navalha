package br.com.ferroenavalha.compartilhado.domain;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.Objects;

public record IntervaloHorario(LocalDateTime inicio, LocalDateTime fim) {

    public IntervaloHorario {
        Objects.requireNonNull(inicio, "O início do intervalo é obrigatório.");
        Objects.requireNonNull(fim, "O término do intervalo é obrigatório.");
        if (!fim.isAfter(inicio)) {
            throw new ValidacaoException("horario", "O término do atendimento deve ser posterior ao início.");
        }
    }

    public static IntervaloHorario de(LocalDate data, LocalTime horarioInicio, Duracao duracao) {
        Objects.requireNonNull(data, "A data é obrigatória.");
        Objects.requireNonNull(horarioInicio, "O horário de início é obrigatório.");
        Objects.requireNonNull(duracao, "A duração é obrigatória.");
        LocalDateTime inicioCalculado = LocalDateTime.of(data, horarioInicio);
        LocalDateTime fimCalculado = inicioCalculado.plusMinutes(duracao.minutos());
        return new IntervaloHorario(inicioCalculado, fimCalculado);
    }

    public LocalDate data() {
        return inicio.toLocalDate();
    }

    public LocalTime horarioInicio() {
        return inicio.toLocalTime();
    }

    public LocalTime horarioFim() {
        return fim.toLocalTime();
    }

    public boolean sobrepoe(IntervaloHorario outro) {
        Objects.requireNonNull(outro, "O intervalo de comparação é obrigatório.");
        return inicio.isBefore(outro.fim()) && fim.isAfter(outro.inicio());
    }

    public boolean estaDentroDoExpediente(LocalTime abertura, LocalTime fechamento) {
        Objects.requireNonNull(abertura, "O horário de abertura é obrigatório.");
        Objects.requireNonNull(fechamento, "O horário de fechamento é obrigatório.");
        LocalDateTime inicioExpediente = LocalDateTime.of(data(), abertura);
        LocalDateTime fimExpediente = LocalDateTime.of(data(), fechamento);
        return !inicio.isBefore(inicioExpediente) && !fim.isAfter(fimExpediente);
    }
}
