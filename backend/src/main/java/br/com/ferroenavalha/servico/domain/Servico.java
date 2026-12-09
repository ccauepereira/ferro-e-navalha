package br.com.ferroenavalha.servico.domain;

import br.com.ferroenavalha.compartilhado.domain.Dinheiro;
import br.com.ferroenavalha.compartilhado.domain.Duracao;
import br.com.ferroenavalha.compartilhado.domain.RegraExpediente;
import br.com.ferroenavalha.compartilhado.domain.TextoNormalizado;
import br.com.ferroenavalha.compartilhado.domain.ValidacaoException;
import java.util.Objects;
import java.util.UUID;

public final class Servico {

    private final String id;
    private String nome;
    private CategoriaServico categoria;
    private Dinheiro preco;
    private Duracao duracao;
    private boolean ativo;

    private Servico(
            String id,
            String nome,
            CategoriaServico categoria,
            Dinheiro preco,
            Duracao duracao,
            boolean ativo) {
        this.id = validarId(id);
        this.nome = validarNome(nome);
        this.categoria = Objects.requireNonNull(categoria, "A categoria do serviço é obrigatória.");
        this.preco = Objects.requireNonNull(preco, "O preço do serviço é obrigatório.");
        this.duracao = validarDuracao(duracao.minutos());
        this.ativo = ativo;
    }

    public static Servico criar(String nome, CategoriaServico categoria, long precoCentavos, int duracaoMinutos) {
        return new Servico(
                UUID.randomUUID().toString(),
                nome,
                validarCategoria(categoria),
                Dinheiro.deCentavos(precoCentavos),
                validarDuracao(duracaoMinutos),
                true
        );
    }

    public static Servico reconstituir(
            String id,
            String nome,
            CategoriaServico categoria,
            long precoCentavos,
            int duracaoMinutos,
            boolean ativo) {
        return new Servico(
                id,
                nome,
                validarCategoria(categoria),
                Dinheiro.deCentavos(precoCentavos),
                validarDuracao(duracaoMinutos),
                ativo
        );
    }

    public void atualizar(
            String novoNome,
            CategoriaServico novaCategoria,
            long novoPrecoCentavos,
            int novaDuracaoMinutos,
            boolean novoAtivo) {
        String nomeValidado = validarNome(novoNome);
        CategoriaServico categoriaValidada = validarCategoria(novaCategoria);
        Dinheiro precoValidado = Dinheiro.deCentavos(novoPrecoCentavos);
        Duracao duracaoValidada = validarDuracao(novaDuracaoMinutos);

        this.nome = nomeValidado;
        this.categoria = categoriaValidada;
        this.preco = precoValidado;
        this.duracao = duracaoValidada;
        this.ativo = novoAtivo;
    }

    public boolean correspondeABusca(String termoNormalizado) {
        if (termoNormalizado.isEmpty()) {
            return true;
        }
        String alvo = TextoNormalizado.normalizarParaBusca(nome + " " + categoria.rotulo());
        return alvo.contains(termoNormalizado);
    }

    public Servico copiar() {
        return new Servico(id, nome, categoria, preco, duracao, ativo);
    }

    public String id() {
        return id;
    }

    public String nome() {
        return nome;
    }

    public CategoriaServico categoria() {
        return categoria;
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
            throw new ValidacaoException("O identificador do serviço é obrigatório.");
        }
        return id.trim();
    }

    private static String validarNome(String nome) {
        String limpo = TextoNormalizado.limparOpcional(nome);
        if (limpo.isEmpty() || limpo.length() > RegraExpediente.NOME_MAX) {
            throw new ValidacaoException("servico-nome", "Informe o nome do serviço.");
        }
        return limpo;
    }

    private static CategoriaServico validarCategoria(CategoriaServico categoria) {
        if (categoria == null) {
            throw new ValidacaoException("servico-categoria", "Selecione uma categoria válida.");
        }
        return categoria;
    }

    private static Duracao validarDuracao(int minutos) {
        return Duracao.validarFaixa(
                minutos,
                RegraExpediente.DURACAO_MIN_SERVICO,
                RegraExpediente.DURACAO_MAX_SERVICO,
                "servico-duracao",
                "Informe a duração entre "
                        + RegraExpediente.DURACAO_MIN_SERVICO
                        + " e "
                        + RegraExpediente.DURACAO_MAX_SERVICO
                        + " minutos."
        );
    }
}
