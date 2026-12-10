package br.com.ferroenavalha.agendamento.domain;

import br.com.ferroenavalha.agendamento.domain.strategy.PoliticaCalculoAgendamento;
import br.com.ferroenavalha.compartilhado.domain.DetalheErro;
import br.com.ferroenavalha.compartilhado.domain.Dinheiro;
import br.com.ferroenavalha.compartilhado.domain.Duracao;
import br.com.ferroenavalha.compartilhado.domain.RegraExpediente;
import br.com.ferroenavalha.compartilhado.domain.Telefone;
import br.com.ferroenavalha.compartilhado.domain.TextoNormalizado;
import br.com.ferroenavalha.compartilhado.domain.ValidacaoException;
import br.com.ferroenavalha.profissional.domain.Profissional;
import br.com.ferroenavalha.servico.domain.Adicional;
import br.com.ferroenavalha.servico.domain.Servico;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.UUID;

public final class FabricaAgendamento {
    private final PoliticaCalculoAgendamento politicaCalculo;

    public FabricaAgendamento(PoliticaCalculoAgendamento politicaCalculo) {
        this.politicaCalculo =
                Objects.requireNonNull(politicaCalculo, "A política de cálculo é obrigatória.");
    }

    public Agendamento criar(DadosAgendamento dados, Servico servico, Profissional profissional,
            List<Adicional> adicionais, LocalDate dataAtual, Agendamento anterior) {
        Objects.requireNonNull(dados, "Os dados do agendamento são obrigatórios.");
        Objects.requireNonNull(dataAtual, "A data de referência é obrigatória.");
        List<Adicional> adicionaisUnicos = FabricaAgendamento.deduplicar(adicionais);
        FabricaAgendamento.validarRegrasEntrada(dados, servico, profissional, adicionaisUnicos,
                dataAtual, anterior);
        String nomeLimpo = TextoNormalizado.limparOpcional(dados.clienteNome());
        Telefone telefone = Telefone.de(dados.telefone());
        String observacoesLimpas = TextoNormalizado.limparOpcional(dados.observacoes());
        String clienteIdLimpo = FabricaAgendamento.normalizarIdOpcional(dados.clienteId());
        LocalTime horarioNormalizado = dados.horario().withSecond(0).withNano(0);
        Dinheiro valor = this.politicaCalculo.calcularValor(servico, dados.categoriaProfissional(),
                adicionaisUnicos, dados.quantidade());
        Duracao duracao =
                this.politicaCalculo.calcularDuracao(servico, adicionaisUnicos, dados.quantidade());
        List<SnapshotAdicional> snapshots =
                adicionaisUnicos.stream().map(SnapshotAdicional::de).toList();
        long agora = System.currentTimeMillis();
        String id = anterior != null ? anterior.id() : UUID.randomUUID().toString();
        StatusAgendamento status =
                anterior != null ? anterior.status() : StatusAgendamento.AGENDADO;
        long criadoEm = anterior != null ? anterior.criadoEm() : agora;
        return new Agendamento(
                id,
                clienteIdLimpo,
                nomeLimpo,
                telefone,
                servico.id(),
                servico.nome(),
                dados.categoriaProfissional(),
                profissional != null ? profissional.id() : null,
                profissional != null ? profissional.nome() : null,
                snapshots,
                dados.quantidade(),
                dados.prioridade(),
                dados.modalidade(),
                dados.data(),
                horarioNormalizado,
                observacoesLimpas,
                duracao,
                valor,
                status,
                criadoEm,
                agora);
    }

    private static void validarRegrasEntrada(DadosAgendamento dados, Servico servico, Profissional profissional,
            List<Adicional> adicionais, LocalDate dataAtual, Agendamento anterior) {
        List<DetalheErro> erros = new ArrayList<>();
        FabricaAgendamento.validarCamposBasicos(dados, dataAtual, anterior, erros);
        FabricaAgendamento.validarReferenciasAtivas(dados, servico, profissional, adicionais, anterior, erros);
        if (!erros.isEmpty()) {
            throw new ValidacaoException(erros.getFirst().mensagem(), erros);
        }
    }

    private static void validarCamposBasicos(DadosAgendamento dados, LocalDate dataAtual, Agendamento anterior,
            List<DetalheErro> erros) {
        String clienteNome = TextoNormalizado.limparOpcional(dados.clienteNome());
        if (clienteNome.isEmpty() || clienteNome.length() > RegraExpediente.NOME_MAX) {
            erros.add(
                    new DetalheErro(
                            "nome",
                            "Informe o nome do cliente (até "
                                    + RegraExpediente.NOME_MAX
                                    + " caracteres)."));
        }
        if (TextoNormalizado.limparOpcional(dados.telefone()).length() > RegraExpediente.TELEFONE_MAX) {
            erros.add(new DetalheErro("telefone", "O telefone excede o limite permitido."));
        }
        if (dados.quantidade() < RegraExpediente.VAGAS_MIN
                || dados.quantidade() > RegraExpediente.VAGAS_MAX) {
            erros.add(
                    new DetalheErro(
                            "quantidade",
                            "Informe de "
                                    + RegraExpediente.VAGAS_MIN
                                    + " a "
                                    + RegraExpediente.VAGAS_MAX
                                    + " vagas."));
        }
        boolean prioridadeInvalida = dados.prioridade() < RegraExpediente.PRIORIDADE_MIN
                || dados.prioridade() > RegraExpediente.PRIORIDADE_MAX;
        if (prioridadeInvalida) {
            erros.add(
                    new DetalheErro(
                            "prioridade",
                            "A prioridade deve estar entre "
                                    + RegraExpediente.PRIORIDADE_MIN
                                    + " e "
                                    + RegraExpediente.PRIORIDADE_MAX
                                    + "."));
        }
        if (dados.modalidade() == null) {
            erros.add(
                    new DetalheErro("grupo-modalidade", "Selecione a modalidade do atendimento."));
        }
        if (dados.data() == null) {
            erros.add(new DetalheErro("data", "Informe uma data válida."));
        } else if (dados.data().isBefore(dataAtual)
                && (anterior == null || !anterior.data().equals(dados.data()))) {
            erros.add(new DetalheErro("data", "Escolha uma data a partir de hoje."));
        }
        if (dados.horario() == null) {
            erros.add(new DetalheErro("horario", "Informe um horário válido."));
        }
        if (TextoNormalizado.limparOpcional(dados.observacoes()).length()
                > RegraExpediente.OBSERVACOES_AGENDAMENTO_MAX) {
            erros.add(
                    new DetalheErro(
                            "observacoes",
                            "As observações excedem "
                                    + RegraExpediente.OBSERVACOES_AGENDAMENTO_MAX
                                    + " caracteres."));
        }
    }

    private static void validarReferenciasAtivas(DadosAgendamento dados, Servico servico, Profissional profissional,
            List<Adicional> adicionais, Agendamento anterior, List<DetalheErro> erros) {
        if (servico == null) {
            erros.add(new DetalheErro("servico", "Selecione um serviço principal."));
        } else if (!(servico.ativo()
                || anterior != null && anterior.servicoId().equals(servico.id()))) {
            erros.add(new DetalheErro("servico", "O serviço escolhido está inativo."));
        }
        if (dados.categoriaProfissional() == null) {
            erros.add(
                    new DetalheErro(
                            "grupo-profissional", "Selecione a categoria do profissional."));
        }
        if (profissional != null) {
            boolean mesmoProfissional = anterior != null
                    && profissional.id().equals(anterior.profissionalId());
            if (!profissional.ativo() && !mesmoProfissional) {
                erros.add(new DetalheErro("barbeiro", "O profissional selecionado está inativo."));
            }
            if (dados.categoriaProfissional() != null
                    && profissional.categoria() != dados.categoriaProfissional()) {
                erros.add(
                        new DetalheErro(
                                "barbeiro",
                                "A categoria selecionada não corresponde ao profissional"
                                    + " escolhido."));
            }
        }
        List<String> anterioresIds = anterior == null ? List.of() : anterior.adicionaisIds();
        boolean possuiAdicionalIndisponivel = adicionais.stream()
                .anyMatch(adicional -> !adicional.ativo() && !anterioresIds.contains(adicional.id()));
        if (possuiAdicionalIndisponivel) {
            erros.add(
                    new DetalheErro(
                            "grupo-adicionais", "Há cuidados extras indisponíveis ou inativos."));
        }
    }

    private static List<Adicional> deduplicar(List<Adicional> adicionais) {
        if (adicionais == null || adicionais.isEmpty()) {
            return List.of();
        }
        Map<String, Adicional> unicos = new LinkedHashMap<>();
        for (Adicional item : adicionais) {
            if (item != null) {
                unicos.putIfAbsent(item.id(), item);
            }
        }
        return List.copyOf(unicos.values());
    }

    private static String normalizarIdOpcional(String id) {
        if (id == null || id.isBlank()) {
            return null;
        }
        return id.trim();
    }
}
