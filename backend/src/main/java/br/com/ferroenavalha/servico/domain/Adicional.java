package br.com.ferroenavalha.servico.domain;

import br.com.ferroenavalha.compartilhado.domain.Dinheiro;
import br.com.ferroenavalha.compartilhado.domain.Duracao;
import br.com.ferroenavalha.compartilhado.domain.RegraExpediente;
import br.com.ferroenavalha.compartilhado.domain.TextoNormalizado;
import br.com.ferroenavalha.compartilhado.domain.ValidacaoException;
import java.util.Objects;
import java.util.UUID;

public final class Adicional {

    private final String id;
    private String nome;
    private Dinheiro preco;
    private Duracao duracao;
    private boolean ativo;

    private Adicional(String id, String nome, Dinheiro preco, Duracao duracao, boolean ativo) {
        this.id = validarId(id);
        this.nome = validarNome(nome);
        this.preco = Objects.requireNonNull(preco, "O preço do adicional é obrigatório.");
        this.duracao = validarDuracao(duracao.minutos());
        this.ativo = ativo;
    }

    public static Adicional criar(String nome, long precoCentavos, int duracaoMinutos) {
        return new Adicional(
                UUID.randomUUID().toString(),
                nome,
                Dinheiro.deCentavos(precoCentavos),
                validarDuracao(duracaoMinutos),
                true
        );
    }

    public static Adicional reconstituir(
            String id,
            String nome,
            long precoCentavos,
            int duracaoMinutos,
            boolean ativo) {
        return new Adicional(
                id,
                nome,
                Dinheiro.deCentavos(precoCentavos),
                validarDuracao(duracaoMinutos),
                ativo
        );
    }

    public void atualizar(String novoNome, long novoPrecoCentavos, int novaDuracaoMinutos, boolean novoAtivo) {
        String nomeValidado = validarNome(novoNome);
        Dinheiro precoValidado = Dinheiro.deCentavos(novoPrecoCentavos);
        Duracao duracaoValidada = validarDuracao(novaDuracaoMinutos);

        this.nome = nomeValidado;
        this.preco = precoValidado;
        this.duracao = duracaoValidada;
        this.ativo = novoAtivo;
    }

    public Adicional copiar() {
        return new Adicional(id, nome, preco, duracao, ativo);
    }

    public String id() {
        return id;
    }

    public String nome() {
        return nome;
    }

    public Dinheiro preco() {
        return preco;
    }

    public Duracao duracao() {
        return duracao;
    }

    public boolean ativo() {
        return ativo;
    }

    private static String validarId(String id) {
        if (id == null || id.isBlank()) {
            throw new ValidacaoException("O identificador do adicional é obrigatório.");
        }
        return id.trim();
    }

    private static String validarNome(String nome) {
        String limpo = TextoNormalizado.limparOpcional(nome);
        if (limpo.isEmpty() || limpo.length() > RegraExpediente.NOME_MAX) {
            throw new ValidacaoException("adicional-nome", "Informe o nome do adicional.");
        }
        return limpo;
    }

    private static Duracao validarDuracao(int minutos) {
        return Duracao.validarFaixa(
                minutos,
                RegraExpediente.DURACAO_MIN_ADICIONAL,
                RegraExpediente.DURACAO_MAX_ADICIONAL,
                "adicional-duracao",
                "Informe a duração entre "
                        + RegraExpediente.DURACAO_MIN_ADICIONAL
                        + " e "
                        + RegraExpediente.DURACAO_MAX_ADICIONAL
                        + " minutos."
        );
    }
}
