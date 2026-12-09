package br.com.ferroenavalha.compartilhado.application;

import java.util.function.Supplier;

public interface SincronizadorOperacoes {

    <T> T executar(Supplier<T> operacao);

    void executar(Runnable operacao);
}
