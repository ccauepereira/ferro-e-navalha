package br.com.ferroenavalha.agendamento.domain;

import br.com.ferroenavalha.compartilhado.domain.Dinheiro;
import br.com.ferroenavalha.compartilhado.domain.Duracao;
import br.com.ferroenavalha.compartilhado.domain.IntervaloHorario;
import br.com.ferroenavalha.compartilhado.domain.Telefone;
import br.com.ferroenavalha.compartilhado.domain.TextoNormalizado;
import br.com.ferroenavalha.profissional.domain.CategoriaProfissional;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Objects;

public final class Agendamento {

    private final String id;
    private final String clienteId;
    private final String clienteNome;
    private final Telefone telefone;
    private final String servicoId;
    private final String servicoNome;
    private final CategoriaProfissional categoriaProfissional;
    private final String profissionalId;
    private final String profissionalNome;
    private final List<SnapshotAdicional> adicionais;
    private final int quantidade;
    private final int prioridade;
    private final ModalidadeAtendimento modalidade;
    private final LocalDate data;
    private final LocalTime horario;
    private final String observacoes;
    private final Duracao duracao;
    private final Dinheiro valor;
    private StatusAgendamento status;
    private final long criadoEm;
    private long atualizadoEm;

    Agendamento(
            String id,
            String clienteId,
            String clienteNome,
            Telefone telefone,
            String servicoId,
            String servicoNome,
            CategoriaProfissional categoriaProfissional,
            String profissionalId,
            String profissionalNome,
            List<SnapshotAdicional> adicionais,
            int quantidade,
            int prioridade,
            ModalidadeAtendimento modalidade,
            LocalDate data,
            LocalTime horario,
            String observacoes,
            Duracao duracao,
            Dinheiro valor,
            StatusAgendamento status,
            long criadoEm,
            long atualizadoEm) {
        this.id = Objects.requireNonNull(id, "ID do agendamento é obrigatório.");
        this.clienteId = clienteId;
        this.clienteNome = Objects.requireNonNull(clienteNome, "Nome do cliente é obrigatório.");
        this.telefone = Objects.requireNonNull(telefone, "Telefone é obrigatório.");
        this.servicoId = Objects.requireNonNull(servicoId, "ID do serviço é obrigatório.");
        this.servicoNome = Objects.requireNonNull(servicoNome, "Nome do serviço é obrigatório.");
        this.categoriaProfissional = Objects.requireNonNull(categoriaProfissional, "Categoria é obrigatória.");
        this.profissionalId = profissionalId;
        this.profissionalNome = profissionalNome;
        this.adicionais = List.copyOf(adicionais);
        this.quantidade = quantidade;
        this.prioridade = prioridade;
        this.modalidade = Objects.requireNonNull(modalidade, "Modalidade é obrigatória.");
        this.data = Objects.requireNonNull(data, "Data é obrigatória.");
        this.horario = Objects.requireNonNull(horario, "Horário é obrigatório.");
        this.observacoes = Objects.requireNonNull(observacoes, "Observações não podem ser nulas.");
        this.duracao = Objects.requireNonNull(duracao, "Duração é obrigatória.");
        this.valor = Objects.requireNonNull(valor, "Valor é obrigatório.");
        this.status = Objects.requireNonNull(status, "Status é obrigatório.");
        this.criadoEm = criadoEm;
        this.atualizadoEm = atualizadoEm;
    }

    public void alterarStatus(StatusAgendamento novoStatus, boolean possuiPagamento) {
        this.status.validarTransicaoPara(novoStatus, possuiPagamento);
        this.status = novoStatus;
        this.atualizadoEm = System.currentTimeMillis();
    }

    public IntervaloHorario intervaloHorario() {
        return IntervaloHorario.de(data, horario, duracao);
    }

    public Agendamento comStatusProjetado(StatusAgendamento statusProjetado) {
        return new Agendamento(
                id, clienteId, clienteNome, telefone, servicoId, servicoNome, categoriaProfissional,
                profissionalId, profissionalNome, adicionais, quantidade, prioridade, modalidade,
                data, horario, observacoes, duracao, valor, statusProjetado, criadoEm, atualizadoEm
        );
    }

    public Agendamento copiar() {
        return new Agendamento(
                id, clienteId, clienteNome, telefone, servicoId, servicoNome, categoriaProfissional,
                profissionalId, profissionalNome, adicionais, quantidade, prioridade, modalidade,
                data, horario, observacoes, duracao, valor, status, criadoEm, atualizadoEm
        );
    }

    public boolean correspondeABusca(String termoNormalizado) {
        if (termoNormalizado.isEmpty()) {
            return true;
        }
        String nomeProfissional = profissionalNome == null ? "" : profissionalNome;
        String alvo = TextoNormalizado.normalizarParaBusca(
                clienteNome + " " + telefone.valor() + " " + servicoNome + " " + nomeProfissional
        );
        return alvo.contains(termoNormalizado);
    }

    public List<String> adicionaisIds() {
        return adicionais.stream().map(SnapshotAdicional::id).toList();
    }

    public List<String> adicionaisNomes() {
        return adicionais.stream().map(SnapshotAdicional::nome).toList();
    }

    public String id() {
        return id;
    }

    public String clienteId() {
        return clienteId;
    }

    public String clienteNome() {
        return clienteNome;
    }

    public Telefone telefone() {
        return telefone;
    }

    public String servicoId() {
        return servicoId;
    }

    public String servicoNome() {
        return servicoNome;
    }

    public CategoriaProfissional categoriaProfissional() {
        return categoriaProfissional;
    }

    public String profissionalId() {
        return profissionalId;
    }

    public String profissionalNome() {
        return profissionalNome;
    }

    public List<SnapshotAdicional> adicionais() {
        return adicionais;
    }

    public int quantidade() {
        return quantidade;
    }

    public int prioridade() {
        return prioridade;
    }

    public ModalidadeAtendimento modalidade() {
        return modalidade;
    }

    public LocalDate data() {
        return data;
    }

    public LocalTime horario() {
        return horario;
    }

    public String observacoes() {
        return observacoes;
    }

    public Duracao duracao() {
        return duracao;
    }

    public Dinheiro valor() {
        return valor;
    }

    public StatusAgendamento status() {
        return status;
    }

    public long criadoEm() {
        return criadoEm;
    }

    public long atualizadoEm() {
        return atualizadoEm;
    }
}
