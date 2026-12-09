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
        let anterior = null;
        if (idEdicao) {
            anterior = this.estado.agendamentos.find(item => item.id === idEdicao) || null;
            if (!anterior) {
                throw new ErroAplicacao('NAO_ENCONTRADO', 'Agendamento não encontrado.', [], 404);
            }
            if (this.obterPagamentoDoAgendamento(anterior.id)) {
                throw new ErroAplicacao('INTEGRIDADE', 'Estorne o pagamento registrado antes de editar este agendamento.', [], 409);
            }
        }

        // Valida agendamento e disponibilidade ANTES de criar cliente novo (evita cliente órfão em erro).
        const previa = FabricaEntidades.criarAgendamento(
            { ...dadosFormulario, clienteId: dadosFormulario.clienteId || null },
            this.estado,
            anterior
        );
        ValidadorDominio.validarDisponibilidade(previa, this.estado.agendamentos);

        let clienteId = previa.clienteId;
        if (!clienteId && dadosFormulario.salvarNovoCliente && previa.clienteNome) {
            const existente = this.estado.clientes.find(c =>
                normalizarTexto(c.nome) === normalizarTexto(previa.clienteNome) &&
                c.telefone === previa.telefone
            );
            if (existente) {
                clienteId = existente.id;
            } else {
                const novoCliente = FabricaEntidades.criarCliente({
                    nome: previa.clienteNome,
                    telefone: previa.telefone,
                    email: '',
                    observacoes: ''
                });
                const clienteSalvo = await this.api.criarCliente(novoCliente);
                clienteId = clienteSalvo?.id || novoCliente.id;
            }
        }

        const agendamento = clienteId === previa.clienteId ? previa : { ...previa, clienteId };
        const salvo = anterior
            ? await this.api.atualizarAgendamento(anterior.id, agendamento)
            : await this.api.criarAgendamento(agendamento);

        await this.carregarTudo();
        return salvo || agendamento;
    }

    async alterarStatusAgendamento(id, novoStatus) {
        if (!pertenceA(STATUS_AGENDAMENTO, novoStatus)) {
            throw new ErroAplicacao('VALIDACAO', 'Situação de agendamento inválida.', [{ campo: 'status', mensagem: 'Valor inválido.' }], 400);
        }
        const atual = this.estado.agendamentos.find(item => item.id === id);
        if (!atual) {
            throw new ErroAplicacao('NAO_ENCONTRADO', 'Agendamento não encontrado.', [], 404);
        }
        if (this.obterPagamentoDoAgendamento(id) && novoStatus !== 'ATENDIDO') {
            throw new ErroAplicacao('INTEGRIDADE', 'Estorne o pagamento registrado antes de alterar a situação deste agendamento.', [], 409);
        }
        if (atual.status === 'CANCELADO' && novoStatus === 'ATENDIDO') {
            throw new ErroAplicacao('INTEGRIDADE', 'Reative o agendamento cancelado antes de marcá-lo como atendido.', [], 409);
        }
        if (novoStatus === 'AGENDADO') {
            ValidadorDominio.validarDisponibilidade({ ...atual, status: 'AGENDADO' }, this.estado.agendamentos);
        }
        const salvo = await this.api.atualizarStatusAgendamento(id, novoStatus);
        await this.carregarTudo();
        return salvo;
    }

    async excluirAgendamento(id) {
        if (this.obterPagamentoDoAgendamento(id)) {
            throw new ErroAplicacao('INTEGRIDADE', 'Estorne o pagamento registrado antes de excluir este agendamento.', [], 409);
        }
        await this.api.excluirAgendamento(id);
        await this.carregarTudo();
    }

    async salvarCliente(dados, idEdicao = null) {
        let anterior = null;
        if (idEdicao) {
            anterior = this.estado.clientes.find(item => item.id === idEdicao) || null;
            if (!anterior) {
                throw new ErroAplicacao('NAO_ENCONTRADO', 'Cliente não encontrado.', [], 404);
            }
        }
        const cliente = FabricaEntidades.criarCliente(dados, anterior);
        const salvo = anterior
            ? await this.api.atualizarCliente(anterior.id, cliente)
            : await this.api.criarCliente(cliente);
        await this.carregarTudo();
        return salvo || cliente;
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
        let anterior = null;
        if (idEdicao) {
            anterior = this.estado.servicos.find(item => item.id === idEdicao) || null;
            if (!anterior) {
                throw new ErroAplicacao('NAO_ENCONTRADO', 'Serviço não encontrado.', [], 404);
            }
        }
        const servico = FabricaEntidades.criarServico(dados, anterior);
        const salvo = anterior
            ? await this.api.atualizarServico(anterior.id, servico)
            : await this.api.criarServico(servico);
        await this.carregarTudo();
        return salvo || servico;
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
        let anterior = null;
        if (idEdicao) {
            anterior = this.estado.adicionais.find(item => item.id === idEdicao) || null;
            if (!anterior) {
                throw new ErroAplicacao('NAO_ENCONTRADO', 'Adicional não encontrado.', [], 404);
            }
        }
        const adicional = FabricaEntidades.criarAdicional(dados, anterior);
        const salvo = anterior
            ? await this.api.atualizarAdicional(anterior.id, adicional)
            : await this.api.criarAdicional(adicional);
        await this.carregarTudo();
        return salvo || adicional;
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
        let anterior = null;
        if (idEdicao) {
            anterior = this.estado.profissionais.find(item => item.id === idEdicao) || null;
            if (!anterior) {
                throw new ErroAplicacao('NAO_ENCONTRADO', 'Profissional não encontrado.', [], 404);
            }
        }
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

        const salvo = anterior
            ? await this.api.atualizarProfissional(anterior.id, profissional)
            : await this.api.criarProfissional(profissional);
        await this.carregarTudo();
        return salvo || profissional;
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
        const salvo = await this.api.criarPagamento(pagamento);
        await this.carregarTudo();
        return salvo || pagamento;
    }

    async removerPagamento(pagamentoId) {
        await this.api.excluirPagamento(pagamentoId);
        await this.carregarTudo();
    }
}
