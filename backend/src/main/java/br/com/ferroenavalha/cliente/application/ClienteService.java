package br.com.ferroenavalha.cliente.application;

import br.com.ferroenavalha.cliente.domain.Cliente;
import br.com.ferroenavalha.cliente.repository.ClienteRepository;
import br.com.ferroenavalha.compartilhado.application.SincronizadorOperacoes;
import br.com.ferroenavalha.compartilhado.domain.CodigoErro;
import br.com.ferroenavalha.compartilhado.domain.ConflitoNegocioException;
import br.com.ferroenavalha.compartilhado.domain.RecursoNaoEncontradoException;
import br.com.ferroenavalha.compartilhado.domain.TextoNormalizado;
import java.util.List;
import java.util.Objects;
import org.springframework.stereotype.Service;

@Service
public class ClienteService {

    private static final String MSG_NAO_ENCONTRADO = "Cliente não encontrado.";

    private final ClienteRepository clienteRepository;
    private final VerificadorVinculosCliente verificadorVinculos;
    private final SincronizadorOperacoes sincronizador;

    public ClienteService(
            ClienteRepository clienteRepository,
            VerificadorVinculosCliente verificadorVinculos,
            SincronizadorOperacoes sincronizador) {
        this.clienteRepository = Objects.requireNonNull(clienteRepository);
        this.verificadorVinculos = Objects.requireNonNull(verificadorVinculos);
        this.sincronizador = Objects.requireNonNull(sincronizador);
    }

    public List<Cliente> listar(String busca) {
        String termo = TextoNormalizado.normalizarParaBusca(busca);
        return clienteRepository.listarTodos().stream()
                .filter(cliente -> cliente.correspondeABusca(termo))
                .toList();
    }

    public Cliente criar(String nome, String telefone, String email, String observacoes) {
        Cliente novo = Cliente.criar(nome, telefone, email, observacoes);
        return clienteRepository.inserir(novo);
    }

    public Cliente atualizar(String id, String nome, String telefone, String email, String observacoes) {
        return sincronizador.executar(() -> {
            Cliente existente = clienteRepository.buscarPorId(id)
                    .orElseThrow(() -> new RecursoNaoEncontradoException(MSG_NAO_ENCONTRADO));
            existente.atualizarDados(nome, telefone, email, observacoes);
            return clienteRepository.atualizar(existente);
        });
    }

    public void excluir(String id) {
        sincronizador.executar(() -> {
            if (clienteRepository.buscarPorId(id).isEmpty()) {
                throw new RecursoNaoEncontradoException(MSG_NAO_ENCONTRADO);
            }
            if (verificadorVinculos.possuiAgendamentosParaCliente(id)) {
                throw new ConflitoNegocioException(
                        CodigoErro.INTEGRIDADE,
                        "Não é possível excluir este cliente porque existem agendamentos vinculados ao histórico."
                );
            }
            clienteRepository.excluirPorId(id);
        });
    }
}
