package br.com.ferroenavalha.compartilhado.infrastructure;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;
import org.junit.jupiter.api.Test;

class SincronizadorOperacoesCriticasTest {

    @Test
    void executaOperacoesCriticasUmaPorVez() throws InterruptedException {
        SincronizadorOperacoesCriticas sincronizador = new SincronizadorOperacoesCriticas();
        int quantidadeOperacoes = 20;
        CountDownLatch inicio = new CountDownLatch(1);
        CountDownLatch concluidas = new CountDownLatch(quantidadeOperacoes);
        AtomicInteger ativas = new AtomicInteger();
        AtomicInteger maximoConcorrente = new AtomicInteger();
        ExecutorService executor = Executors.newFixedThreadPool(quantidadeOperacoes);
        List<Runnable> operacoes = new ArrayList<>();

        for (int indice = 0; indice < quantidadeOperacoes; indice++) {
            operacoes.add(() -> {
                try {
                    inicio.await();
                    sincronizador.executar(() -> {
                        int simultaneas = ativas.incrementAndGet();
                        maximoConcorrente.accumulateAndGet(simultaneas, Math::max);
                        try {
                            Thread.sleep(5);
                        } catch (InterruptedException ex) {
                            Thread.currentThread().interrupt();
                            throw new IllegalStateException(ex);
                        } finally {
                            ativas.decrementAndGet();
                        }
                    });
                } catch (InterruptedException ex) {
                    Thread.currentThread().interrupt();
                } finally {
                    concluidas.countDown();
                }
            });
        }
        operacoes.forEach(executor::submit);
        inicio.countDown();
        boolean todasConcluidas = concluidas.await(5, TimeUnit.SECONDS);
        executor.shutdownNow();

        assertEquals(true, todasConcluidas);
        assertEquals(1, maximoConcorrente.get());
    }
}
