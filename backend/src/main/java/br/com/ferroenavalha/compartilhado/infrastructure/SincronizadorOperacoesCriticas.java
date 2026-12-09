package br.com.ferroenavalha.compartilhado.infrastructure;

import br.com.ferroenavalha.compartilhado.application.SincronizadorOperacoes;
import java.util.concurrent.locks.ReentrantLock;
import java.util.function.Supplier;
import org.springframework.stereotype.Component;

@Component
public class SincronizadorOperacoesCriticas implements SincronizadorOperacoes {

    private final ReentrantLock trava = new ReentrantLock(true);

    @Override
    public <T> T executar(Supplier<T> operacao) {
        trava.lock();
        try {
            return operacao.get();
        } finally {
            trava.unlock();
        }
    }

    @Override
    public void executar(Runnable operacao) {
        trava.lock();
        try {
            operacao.run();
        } finally {
            trava.unlock();
        }
    }
}
