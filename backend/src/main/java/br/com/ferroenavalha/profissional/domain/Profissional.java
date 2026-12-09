package br.com.ferroenavalha.profissional.domain;

import br.com.ferroenavalha.compartilhado.domain.RegraExpediente;
import br.com.ferroenavalha.compartilhado.domain.TextoNormalizado;
import br.com.ferroenavalha.compartilhado.domain.ValidacaoException;
import java.util.UUID;

public final class Profissional {

    private final String id;
    private String nome;
    private String especialidade;
    private CategoriaProfissional categoria;
    private String disponibilidade;
    private boolean ativo;

    private Profissional(
            String id,
            String nome,
            String especialidade,
            CategoriaProfissional categoria,
            String disponibilidade,
            boolean ativo) {
        this.id = validarId(id);
        this.nome = validarNome(nome);
        this.especialidade = validarEspecialidade(especialidade);
        this.categoria = validarCategoria(categoria);
        this.disponibilidade = validarDisponibilidade(disponibilidade);
        this.ativo = ativo;
    }

    public static Profissional criar(
            String nome,
            String especialidade,
            CategoriaProfissional categoria,
            String disponibilidade) {
        return new Profissional(
                UUID.randomUUID().toString(),
                nome,
                especialidade,
                categoria,
                disponibilidade,
                true
        );
    }

    public static Profissional reconstituir(
            String id,
            String nome,
            String especialidade,
            CategoriaProfissional categoria,
            String disponibilidade,
            boolean ativo) {
        return new Profissional(id, nome, especialidade, categoria, disponibilidade, ativo);
    }

    public void atualizar(
            String novoNome,
            String novaEspecialidade,
            CategoriaProfissional novaCategoria,
            String novaDisponibilidade,
            boolean novoAtivo) {
        String nomeValidado = validarNome(novoNome);
        String especialidadeValidada = validarEspecialidade(novaEspecialidade);
        CategoriaProfissional categoriaValidada = validarCategoria(novaCategoria);
        String disponibilidadeValidada = validarDisponibilidade(novaDisponibilidade);

        this.nome = nomeValidado;
        this.especialidade = especialidadeValidada;
        this.categoria = categoriaValidada;
        this.disponibilidade = disponibilidadeValidada;
        this.ativo = novoAtivo;
    }

    public boolean mudouCategoria(CategoriaProfissional novaCategoria) {
        return novaCategoria != null && this.categoria != novaCategoria;
    }

    public Profissional copiar() {
        return new Profissional(id, nome, especialidade, categoria, disponibilidade, ativo);
    }

    public String id() {
        return id;
    }

    public String nome() {
        return nome;
    }

    public String especialidade() {
        return especialidade;
    }

    public CategoriaProfissional categoria() {
        return categoria;
    }

    public String disponibilidade() {
        return disponibilidade;
    }

    public boolean ativo() {
        return ativo;
    }

    private static String validarId(String id) {
        if (id == null || id.isBlank()) {
            throw new ValidacaoException("O identificador do profissional é obrigatório.");
        }
        return id.trim();
    }

    private static String validarNome(String nome) {
        String limpo = TextoNormalizado.limparOpcional(nome);
        if (limpo.isEmpty() || limpo.length() > RegraExpediente.NOME_MAX) {
            throw new ValidacaoException("equipe-nome", "Informe o nome do profissional.");
        }
        return limpo;
    }

    private static String validarEspecialidade(String especialidade) {
        String limpo = TextoNormalizado.limparOpcional(especialidade);
        if (limpo.length() > RegraExpediente.ESPECIALIDADE_MAX) {
            throw new ValidacaoException(
                    "equipe-especialidade",
                    "A especialidade excede " + RegraExpediente.ESPECIALIDADE_MAX + " caracteres."
            );
        }
        return limpo;
    }

    private static CategoriaProfissional validarCategoria(CategoriaProfissional categoria) {
        if (categoria == null) {
            throw new ValidacaoException("equipe-categoria", "Selecione uma categoria válida.");
        }
        return categoria;
    }

    private static String validarDisponibilidade(String disponibilidade) {
        String limpo = TextoNormalizado.limparOpcional(disponibilidade);
        if (limpo.isEmpty()) {
            return RegraExpediente.DISPONIBILIDADE_PADRAO;
        }
        if (limpo.length() > RegraExpediente.DISPONIBILIDADE_MAX) {
            throw new ValidacaoException(
                    "equipe-disponibilidade",
                    "A disponibilidade excede " + RegraExpediente.DISPONIBILIDADE_MAX + " caracteres."
            );
        }
        return limpo;
    }
}
