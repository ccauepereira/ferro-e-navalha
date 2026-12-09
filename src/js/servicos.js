/* ==========================================================================
   ESTRATÉGIAS DE ORDENAÇÃO (Strategy) E SERVICE LAYER + FACADE (FachadaBarbearia)
   Coordena regras de negócio e integridade referencial com injeção de dependência.
   ========================================================================== */

const ESTRATEGIAS_ORDENACAO = Object.freeze({
    horario: (a, b) => (a.data + a.horario).localeCompare(b.data + b.horario),
    recente: (a, b) => b.criadoEm - a.criadoEm,
    valor: (a, b) => b.valorCentavos - a.valorCentavos,
    nome: (a, b) => a.clienteNome.localeCompare(b.clienteNome, 'pt-BR'),
    prioridade: (a, b) => b.prioridade - a.prioridade || (a.data + a.horario).localeCompare(b.data + b.horario)
});

function filtrarEOrdenarAgendamentos(agendamentos, filtros) {
    const termo = normalizarTexto(filtros.busca);
    const comparador = ESTRATEGIAS_ORDENACAO[filtros.ordem] || ESTRATEGIAS_ORDENACAO.horario;

    return agendamentos
        .filter(item => {
            if (termo) {
                const alvo = normalizarTexto(`${item.clienteNome} ${item.telefone} ${item.servicoNome} ${item.profissionalNome || ''}`);
                if (!alvo.includes(termo)) {
                    return false;
                }
            }
            if (filtros.profissionalId && item.profissionalId !== filtros.profissionalId) {
                return false;
            }
            if (filtros.modalidade && item.modalidade !== filtros.modalidade) {
                return false;
            }
            if (filtros.status && item.status !== filtros.status) {
                return false;
            }
            if (filtros.data && item.data !== filtros.data) {
                return false;
            }
            return true;
        })
        .slice()
        .sort(comparador);
}

class FachadaBarbearia {
    constructor(adaptadorApi) {
        this.api = adaptadorApi;
        this.estado = {
            agendamentos: [],
            clientes: [],
            servicos: [],
            adicionais: [],
            profissionais: [],
            pagamentos: []
        };
    }

    async carregarTudo() {
        const [agendamentos, clientes, servicos, adicionais, profissionais, pagamentos] = await Promise.all([
            this.api.listarAgendamentos(),
            this.api.listarClientes(),
            this.api.listarServicos(),
            this.api.listarAdicionais(),
            this.api.listarProfissionais(),
            this.api.listarPagamentos()
        ]);
        this.estado = { agendamentos, clientes, servicos, adicionais, profissionais, pagamentos };
        return this.estado;
    }

    obterEstado() {
        return this.estado;
    }

    obterPagamentoDoAgendamento(agendamentoId) {
        return this.estado.pagamentos.find(item => item.agendamentoId === agendamentoId) || null;
    }

    buscarAgendamento(id) {
        return this.api.buscarAgendamento(id);
    }

    obterResumoFinanceiro(filtros = {}) {
        return this.api.obterResumoFinanceiro(filtros);
    }

    async salvarAgendamento(dadosFormulario, idEdicao = null) {
        const anterior = idEdicao ? this.estado.agendamentos.find(item => item.id === idEdicao) : null;
        if (anterior && this.obterPagamentoDoAgendamento(anterior.id)) {
            throw new ErroAplicacao('INTEGRIDADE', 'Estorne o pagamento registrado antes de editar este agendamento.', [], 409);
        }

        let clienteId = dadosFormulario.clienteId || null;
        if (!clienteId && dadosFormulario.salvarNovoCliente && dadosFormulario.clienteNome) {
            const existente = this.estado.clientes.find(c =>
                normalizarTexto(c.nome) === normalizarTexto(dadosFormulario.clienteNome) &&
                c.telefone === dadosFormulario.telefone
            );
            if (existente) {
                clienteId = existente.id;
            } else {
                const novoCliente = FabricaEntidades.criarCliente({
                    nome: dadosFormulario.clienteNome,
                    telefone: dadosFormulario.telefone,
                    email: '',
                    observacoes: ''
                });
                const clienteSalvo = await this.api.criarCliente(novoCliente);
                clienteId = clienteSalvo?.id || novoCliente.id;
            }
        }

        const agendamento = FabricaEntidades.criarAgendamento(
            { ...dadosFormulario, clienteId },
            this.estado,
            anterior
        );

        ValidadorDominio.validarDisponibilidade(agendamento, this.estado.agendamentos);

        if (anterior) {
            await this.api.atualizarAgendamento(anterior.id, agendamento);
        } else {
            await this.api.criarAgendamento(agendamento);
        }

        await this.carregarTudo();
        return agendamento;
    }

    async alterarStatusAgendamento(id, novoStatus) {
        const atual = this.estado.agendamentos.find(item => item.id === id);
        if (!atual) {
            throw new ErroAplicacao('NAO_ENCONTRADO', 'Agendamento não encontrado.', [], 404);
        }
        if (this.obterPagamentoDoAgendamento(id) && novoStatus !== 'ATENDIDO') {
            throw new ErroAplicacao('INTEGRIDADE', 'Estorne o pagamento registrado antes de alterar a situação deste agendamento.', [], 409);
        }
        if (novoStatus === 'AGENDADO') {
            ValidadorDominio.validarDisponibilidade({ ...atual, status: 'AGENDADO' }, this.estado.agendamentos);
        }
        await this.api.atualizarStatusAgendamento(id, novoStatus);
        await this.carregarTudo();
    }

    async excluirAgendamento(id) {
        if (this.obterPagamentoDoAgendamento(id)) {
            throw new ErroAplicacao('INTEGRIDADE', 'Estorne o pagamento registrado antes de excluir este agendamento.', [], 409);
        }
        await this.api.excluirAgendamento(id);
        await this.carregarTudo();
    }

    async salvarCliente(dados, idEdicao = null) {
        const anterior = idEdicao ? this.estado.clientes.find(item => item.id === idEdicao) : null;
        const cliente = FabricaEntidades.criarCliente(dados, anterior);
        if (anterior) {
            await this.api.atualizarCliente(anterior.id, cliente);
        } else {
            await this.api.criarCliente(cliente);
        }
        await this.carregarTudo();
        return cliente;
    }

    async excluirCliente(id) {
        const possuiVinculo = this.estado.agendamentos.some(item => item.clienteId === id);
        if (possuiVinculo) {
            throw new ErroAplicacao('INTEGRIDADE', 'Não é possível excluir este cliente porque existem agendamentos vinculados ao histórico.', [], 409);
        }
        await this.api.excluirCliente(id);
        await this.carregarTudo();
    }

    async salvarServico(dados, idEdicao = null) {
        const anterior = idEdicao ? this.estado.servicos.find(item => item.id === idEdicao) : null;
        const servico = FabricaEntidades.criarServico(dados, anterior);
        if (anterior) {
            await this.api.atualizarServico(anterior.id, servico);
        } else {
            await this.api.criarServico(servico);
        }
        await this.carregarTudo();
        return servico;
    }

    async alternarAtivoServico(id) {
        const atual = this.estado.servicos.find(item => item.id === id);
        if (!atual) {
            throw new ErroAplicacao('NAO_ENCONTRADO', 'Serviço não encontrado.', [], 404);
        }
        await this.api.atualizarServico(id, { ...atual, ativo: !atual.ativo });
        await this.carregarTudo();
    }

    async salvarAdicional(dados, idEdicao = null) {
        const anterior = idEdicao ? this.estado.adicionais.find(item => item.id === idEdicao) : null;
        const adicional = FabricaEntidades.criarAdicional(dados, anterior);
        if (anterior) {
            await this.api.atualizarAdicional(anterior.id, adicional);
        } else {
            await this.api.criarAdicional(adicional);
        }
        await this.carregarTudo();
        return adicional;
    }

    async alternarAtivoAdicional(id) {
        const atual = this.estado.adicionais.find(item => item.id === id);
        if (!atual) {
            throw new ErroAplicacao('NAO_ENCONTRADO', 'Adicional não encontrado.', [], 404);
        }
        await this.api.atualizarAdicional(id, { ...atual, ativo: !atual.ativo });
        await this.carregarTudo();
    }

    async salvarProfissional(dados, idEdicao = null) {
        const anterior = idEdicao ? this.estado.profissionais.find(item => item.id === idEdicao) : null;
        const profissional = FabricaEntidades.criarProfissional(dados, anterior);

        if (anterior && anterior.categoria !== profissional.categoria) {
            const possuiAgendados = this.estado.agendamentos.some(
                item => item.profissionalId === anterior.id && item.status === 'AGENDADO'
            );
            if (possuiAgendados) {
                throw new ErroAplicacao(
                    'INTEGRIDADE',
                    'Há agendamentos pendentes vinculados a este profissional. Reagende-os antes de alterar a categoria.',
                    [],
                    409
                );
            }
        }

        if (anterior) {
            await this.api.atualizarProfissional(anterior.id, profissional);
        } else {
            await this.api.criarProfissional(profissional);
        }
        await this.carregarTudo();
        return profissional;
    }

    async alternarAtivoProfissional(id) {
        const atual = this.estado.profissionais.find(item => item.id === id);
        if (!atual) {
            throw new ErroAplicacao('NAO_ENCONTRADO', 'Profissional não encontrado.', [], 404);
        }
        await this.api.atualizarProfissional(id, { ...atual, ativo: !atual.ativo });
        await this.carregarTudo();
    }

    async excluirProfissional(id) {
        const possuiVinculo = this.estado.agendamentos.some(item => item.profissionalId === id);
        if (possuiVinculo) {
            throw new ErroAplicacao('INTEGRIDADE', 'Não é possível excluir este profissional porque existem agendamentos vinculados. Utilize desativação.', [], 409);
        }
        await this.api.excluirProfissional(id);
        await this.carregarTudo();
    }

    async registrarPagamento(agendamentoId, formaPagamento) {
        const agendamento = this.estado.agendamentos.find(item => item.id === agendamentoId);
        if (!agendamento) {
            throw new ErroAplicacao('NAO_ENCONTRADO', 'Agendamento não encontrado.', [], 404);
        }
        if (agendamento.status !== 'ATENDIDO') {
            throw new ErroAplicacao('INTEGRIDADE', 'Somente atendimentos concluídos podem receber registro de pagamento.', [], 409);
        }
        if (this.obterPagamentoDoAgendamento(agendamentoId)) {
            throw new ErroAplicacao('CONFLITO', 'Este atendimento já possui um pagamento registrado.', [], 409);
        }

        const pagamento = FabricaEntidades.criarPagamento({
            agendamentoId,
            formaPagamento,
            valorCentavos: agendamento.valorCentavos
        });
        await this.api.criarPagamento(pagamento);
        await this.carregarTudo();
        return pagamento;
    }

    async removerPagamento(pagamentoId) {
        await this.api.excluirPagamento(pagamentoId);
        await this.carregarTudo();
    }
}
