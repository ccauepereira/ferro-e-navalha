package br.com.ferroenavalha.cliente.domain;

import br.com.ferroenavalha.compartilhado.domain.Email;
import br.com.ferroenavalha.compartilhado.domain.RegraExpediente;
import br.com.ferroenavalha.compartilhado.domain.Telefone;
import br.com.ferroenavalha.compartilhado.domain.TextoNormalizado;
import br.com.ferroenavalha.compartilhado.domain.ValidacaoException;

import java.util.Objects;
import java.util.UUID;

public final class Cliente {
    private final String id;
    private String nome;
    private Telefone telefone;
    private Email email;
    private String observacoes;
    private final long criadoEm;

    private Cliente(String id, String nome, Telefone telefone, Email email, String observacoes, long criadoEm) {
        this.id = Cliente.validarId(id);
        this.nome = Cliente.validarNome(nome);
        this.telefone = Objects.requireNonNull(telefone, "Telefone não pode ser nulo.");
        this.email = Objects.requireNonNull(email, "E-mail não pode ser nulo.");
        this.observacoes = Cliente.validarObservacoes(observacoes);
        this.criadoEm = criadoEm;
    }

    public static Cliente criar(String nome, String telefone, String email, String observacoes) {
        return new Cliente(UUID.randomUUID().toString(), nome, Telefone.de(telefone), Email.de(email),
                observacoes, System.currentTimeMillis());
    }

    public static Cliente reconstituir(String id, String nome, String telefone, String email, String observacoes,
            long criadoEm) {
        return new Cliente(id, nome, Telefone.de(telefone), Email.de(email), observacoes, criadoEm);
    }

    public void atualizarDados(String novoNome, String novoTelefone, String novoEmail, String novasObservacoes) {
        String nomeValidado = Cliente.validarNome(novoNome);
        Telefone telefoneValidado = Telefone.de(novoTelefone);
        Email emailValidado = Email.de(novoEmail);
        String observacoesValidadas = Cliente.validarObservacoes(novasObservacoes);
        this.nome = nomeValidado;
        this.telefone = telefoneValidado;
        this.email = emailValidado;
        this.observacoes = observacoesValidadas;
    }

    public Cliente copiar() {
        return new Cliente(this.id, this.nome, this.telefone, this.email, this.observacoes, this.criadoEm);
    }

    public boolean correspondeABusca(String termoNormalizado) {
        if (termoNormalizado.isEmpty()) {
            return true;
        }
        String alvo = TextoNormalizado.normalizarParaBusca(this.nome + " " + this.telefone.valor()
                + " " + this.email.valor());
        return alvo.contains(termoNormalizado);
    }

    public String id() {
        return this.id;
    }

    public String nome() {
        return this.nome;
    }

    public Telefone telefone() {
        return this.telefone;
    }

    public Email email() {
        return this.email;
    }

    public String observacoes() {
        return this.observacoes;
    }

    public long criadoEm() {
        return this.criadoEm;
    }

    private static String validarId(String id) {
        if (id == null || id.isBlank()) {
            throw new ValidacaoException("O identificador do cliente é obrigatório.");
        }
        return id.trim();
    }

    private static String validarNome(String nome) {
        String limpo = TextoNormalizado.limparOpcional(nome);
        if (limpo.isEmpty() || limpo.length() > RegraExpediente.NOME_MAX) {
            throw new ValidacaoException("cliente-nome", "Informe o nome do cliente.");
        }
        return limpo;
    }

    private static String validarObservacoes(String observacoes) {
        String limpo = TextoNormalizado.limparOpcional(observacoes);
        if (limpo.length() > RegraExpediente.OBSERVACOES_CLIENTE_MAX) {
            throw new ValidacaoException(
                    "cliente-observacoes",
                    "As observações excedem "
                            + RegraExpediente.OBSERVACOES_CLIENTE_MAX
                            + " caracteres.");
        }
        return limpo;
    }
}
