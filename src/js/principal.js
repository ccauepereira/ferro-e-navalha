/* ==========================================================================
   CONTROLLER PRINCIPAL, EVENT DELEGATION E COMPOSITION ROOT
   Refatorado de src/js/principal.js (coordenando todas as 7 rotas via DI).
   ========================================================================== */

class ControladorAplicacao {
    constructor(fachada, preferencias) {
        this.fachada = fachada;
        this.preferencias = preferencias;
        this.idEdicaoAgendamento = null;
        this.emExecucao = false;
        this.armazenamentoDisponivel = true;
        this.roteador = new RoteadorHash(
            () => this.aoTrocarRota(),
            rotaInvalida => this.notificar(`Rota "#/${rotaInvalida}" não encontrada. Redirecionado para Início.`)
        );
    }

    notificar(mensagem) {
        obterPorId('notificacao').textContent = mensagem;
    }

    definirCarregamento(ativo) {
        this.emExecucao = ativo;
        obterPorId('indicador-carregamento').hidden = !ativo;
        obterPorId('conteudo').setAttribute('aria-busy', String(ativo));
        for (const id of ['btn-adicionar', 'btn-salvar-cliente', 'btn-salvar-servico', 'btn-salvar-adicional', 'btn-salvar-equipe']) {
            const botao = obterPorId(id);
            if (botao) {
                botao.disabled = ativo || !this.armazenamentoDisponivel;
            }
        }
    }

    async executarAcaoAssincrona(operacao, containerErroId = null, formElement = null) {
        if (this.emExecucao) {
            return false;
        }
        if (!this.armazenamentoDisponivel) {
            this.notificar('Operação indisponível: falha no acesso aos dados.');
            return false;
        }

        if (containerErroId) {
            limparErrosFormulario(containerErroId, formElement);
        }

        this.definirCarregamento(true);
        try {
            await operacao();
            this.renderizarTudo();
            return true;
        } catch (erro) {
            const mensagem = erro instanceof ErroAplicacao
                ? erro.message
                : 'Não foi possível concluir a operação.';
            if (containerErroId && erro instanceof ErroAplicacao && erro.detalhes.length > 0) {
                exibirErrosFormulario(containerErroId, erro.detalhes, formElement);
            } else if (containerErroId) {
                exibirErrosFormulario(containerErroId, [{ campo: null, mensagem }], formElement);
            } else {
                this.notificar(mensagem);
            }
            return false;
        } finally {
            this.definirCarregamento(false);
        }
    }

    aplicarTema(tema) {
        const escuro = tema === 'escuro';
        document.documentElement.dataset.tema = escuro ? 'escuro' : 'claro';
        obterPorId('btn-tema').textContent = escuro ? 'Tema claro' : 'Tema escuro';
        obterPorId('btn-tema').setAttribute('aria-pressed', String(escuro));
    }

    renderizarTudo() {
        const estado = this.fachada.obterEstado();
        const itemEdicao = this.idEdicaoAgendamento
            ? estado.agendamentos.find(a => a.id === this.idEdicaoAgendamento)
            : null;

        ViewInicio.renderizar(estado);
        ViewAgenda.renderizar(estado);
        ViewFormularioAgendamento.sincronizarOpcoes(estado, itemEdicao);
        ViewFormularioAgendamento.atualizarPrevia(estado);
        ViewClientes.renderizar(estado);
        ViewServicos.renderizar(estado);
        ViewEquipe.renderizar(estado);
        ViewFinanceiro.renderizar(estado);
    }

    aoTrocarRota() {
        if (this.roteador.rotaAtual === 'agendar' && !this.idEdicaoAgendamento) {
            ViewFormularioAgendamento.atualizarPrevia(this.fachada.obterEstado());
        }
    }

    iniciarNovoAgendamentoComContexto({ clienteId = '', data = '', horario = '', profissionalId = '' } = {}) {
        const estado = this.fachada.obterEstado();
        this.idEdicaoAgendamento = null;
        ViewFormularioAgendamento.limpar(estado);

        if (clienteId) {
            obterPorId('cliente-cadastrado').value = clienteId;
            this.preencherDadosClienteSelecionado();
        }
        if (data) {
            obterPorId('data').value = data;
        }
        if (horario) {
            obterPorId('horario').value = horario;
        }
        if (profissionalId) {
            obterPorId('barbeiro').value = profissionalId;
            this.sincronizarCategoriaDoBarbeiro();
        }

        ViewFormularioAgendamento.atualizarPrevia(estado);
        this.roteador.navegar('agendar');
        obterPorId('nome').focus();
    }

    preencherDadosClienteSelecionado() {
        const id = obterPorId('cliente-cadastrado').value;
        const cliente = this.fachada.obterEstado().clientes.find(c => c.id === id);
        if (cliente) {
            obterPorId('nome').value = cliente.nome;
            obterPorId('telefone').value = cliente.telefone;
            obterPorId('salvar-novo-cliente').checked = false;
        }
        ViewFormularioAgendamento.atualizarPrevia(this.fachada.obterEstado());
    }

    sincronizarCategoriaDoBarbeiro() {
        const id = obterPorId('barbeiro').value;
        const prof = this.fachada.obterEstado().profissionais.find(p => p.id === id);
        if (prof) {
            for (const radio of document.querySelectorAll('#form-reserva input[name="profissional"]')) {
                radio.checked = radio.value === prof.categoria;
            }
        }
        ViewFormularioAgendamento.atualizarPrevia(this.fachada.obterEstado());
    }

    exportarCsvAgenda() {
        const estado = this.fachada.obterEstado();
        const filtrados = filtrarEOrdenarAgendamentos(estado.agendamentos, ViewAgenda.lerFiltros());
        const cabecalho = ['Data', 'Horário', 'Cliente', 'Telefone', 'Serviço', 'Profissional', 'Modalidade', 'Situação', 'Valor (R$)'];
        const linhas = filtrados.map(item => [
            item.data,
            item.horario,
            item.clienteNome,
            item.telefone,
            item.servicoNome,
            item.profissionalNome || CATEGORIAS_PROFISSIONAL[item.categoriaProfissional]?.rotulo || '',
            MODALIDADES[item.modalidade] || item.modalidade,
            STATUS_AGENDAMENTO[item.status] || item.status,
            (item.valorCentavos / 100).toFixed(2).replace('.', ',')
        ]);
        baixarCsv('agenda-ferro-e-navalha.csv', cabecalho, linhas);
        this.notificar(`Arquivo CSV exportado com ${filtrados.length} registro(s).`);
    }

    exportarCsvFinanceiro() {
        const estado = this.fachada.obterEstado();
        const filtros = ViewFinanceiro.lerFiltros();
        const mapaPagamentos = new Map(estado.pagamentos.map(p => [p.agendamentoId, p]));
        const noPeriodo = ViewFinanceiro.filtrarAgendamentosPeriodo(estado, filtros)
            .filter(item => item.status === 'ATENDIDO')
            .filter(item => {
                const pag = mapaPagamentos.get(item.id);
                if (filtros.forma === 'PENDENTE') return !pag;
                if (filtros.forma) return pag && pag.formaPagamento === filtros.forma;
                return true;
            });

        const cabecalho = ['Data', 'Horário', 'Cliente', 'Serviço', 'Situação financeira', 'Forma de pagamento', 'Valor (R$)'];
        const linhas = noPeriodo.map(item => {
            const pag = mapaPagamentos.get(item.id);
            return [
                item.data,
                item.horario,
                item.clienteNome,
                item.servicoNome,
                pag ? 'Recebido' : 'Pendente',
                pag ? (FORMAS_PAGAMENTO[pag.formaPagamento] || pag.formaPagamento) : '-',
                (item.valorCentavos / 100).toFixed(2).replace('.', ',')
            ];
        });
        baixarCsv('financeiro-ferro-e-navalha.csv', cabecalho, linhas);
        this.notificar(`Relatório financeiro CSV exportado com ${noPeriodo.length} atendimento(s).`);
    }

    configurarEventos() {
        this.configurarEventosGlobais();
        this.configurarEventosInicio();
        this.configurarEventosAgendar();
        this.configurarEventosAgenda();
        this.configurarEventosClientes();
        this.configurarEventosServicos();
        this.configurarEventosEquipe();
        this.configurarEventosFinanceiro();
    }

    configurarEventosGlobais() {
        ViewModalConfirmacao.configurar();

        document.querySelector('.pular').addEventListener('click', evento => {
            evento.preventDefault();
            obterPorId('conteudo').focus();
        });

        obterPorId('btn-tema').addEventListener('click', () => {
            const proximo = document.documentElement.dataset.tema === 'escuro' ? 'claro' : 'escuro';
            this.aplicarTema(proximo);
            if (!this.preferencias.salvarTema(proximo)) {
                this.notificar('Tema aplicado, mas não foi possível salvar a preferência no navegador.');
            }
        });
    }

    configurarEventosInicio() {
        obterPorId('proximos').addEventListener('click', evento => {
            const botao = evento.target.closest('button[data-acao]');
            if (!botao) return;
            if (botao.dataset.acao === 'inicio-ver-agenda') {
                this.roteador.navegar('agenda');
            } else if (botao.dataset.acao === 'inicio-atender') {
                this.executarAcaoAssincrona(async () => {
                    await this.fachada.alterarStatusAgendamento(botao.dataset.id, 'ATENDIDO');
                    this.notificar('Atendimento marcado como concluído.');
                });
            }
        });
    }

    configurarEventosAgendar() {
        const formReserva = obterPorId('form-reserva');
        formReserva.addEventListener('submit', async evento => {
            evento.preventDefault();
            const editando = Boolean(this.idEdicaoAgendamento);
            const dados = ViewFormularioAgendamento.lerFormulario();

            const ok = await this.executarAcaoAssincrona(async () => {
                await this.fachada.salvarAgendamento(dados, this.idEdicaoAgendamento);
                this.idEdicaoAgendamento = null;
                ViewFormularioAgendamento.limpar(this.fachada.obterEstado());
                this.notificar(editando ? 'Agendamento atualizado com sucesso.' : 'Agendamento registrado com sucesso.');
                this.roteador.navegar('agenda');
            }, 'mensagens', formReserva);

            if (ok) {
                obterPorId('titulo-agenda').setAttribute('tabindex', '-1');
                obterPorId('titulo-agenda').focus();
            }
        });

        formReserva.addEventListener('input', () => ViewFormularioAgendamento.atualizarPrevia(this.fachada.obterEstado()));
        formReserva.addEventListener('change', () => ViewFormularioAgendamento.atualizarPrevia(this.fachada.obterEstado()));
        obterPorId('cliente-cadastrado').addEventListener('change', () => this.preencherDadosClienteSelecionado());
        obterPorId('barbeiro').addEventListener('change', () => this.sincronizarCategoriaDoBarbeiro());

        obterPorId('btn-limpar').addEventListener('click', () => {
            this.idEdicaoAgendamento = null;
            ViewFormularioAgendamento.limpar(this.fachada.obterEstado());
            obterPorId('nome').focus();
        });

        obterPorId('btn-cancelar-edicao').addEventListener('click', () => {
            this.idEdicaoAgendamento = null;
            ViewFormularioAgendamento.limpar(this.fachada.obterEstado());
            this.roteador.navegar('agenda');
        });
    }

    configurarEventosAgenda() {
        for (const id of ['busca-cliente', 'filtro-profissional', 'filtro-modalidade', 'filtro-status', 'filtro-data', 'ordenar-lista']) {
            obterPorId(id).addEventListener(id === 'busca-cliente' ? 'input' : 'change', () => {
                ViewAgenda.renderizar(this.fachada.obterEstado());
            });
        }

        obterPorId('btn-limpar-filtros').addEventListener('click', () => {
            for (const id of ['busca-cliente', 'filtro-profissional', 'filtro-modalidade', 'filtro-status', 'filtro-data']) {
                obterPorId(id).value = '';
            }
            obterPorId('ordenar-lista').value = 'horario';
            ViewAgenda.renderizar(this.fachada.obterEstado());
        });

        obterPorId('btn-exportar').addEventListener('click', () => this.exportarCsvAgenda());

        obterPorId('grade-horarios-lista').addEventListener('click', evento => {
            const botao = evento.target.closest('button[data-acao="agendar-horario"]');
            if (!botao || botao.disabled) return;
            this.iniciarNovoAgendamentoComContexto({
                data: botao.dataset.data,
                horario: botao.dataset.horario,
                profissionalId: botao.dataset.profissionalId
            });
        });

        obterPorId('lista-reservas').addEventListener('click', evento => this.tratarAcaoAgenda(evento));
    }

    tratarAcaoAgenda(evento) {
        const botao = evento.target.closest('button[data-acao]');
        if (!botao || this.emExecucao) return;
        const item = this.fachada.obterEstado().agendamentos.find(a => a.id === botao.dataset.id);
        if (!item) return;

        switch (botao.dataset.acao) {
            case 'editar':
                if (this.fachada.obterPagamentoDoAgendamento(item.id)) {
                    this.notificar('Estorne o pagamento registrado antes de editar este agendamento.');
                    return;
                }
                this.idEdicaoAgendamento = item.id;
                ViewFormularioAgendamento.preencherParaEdicao(item, this.fachada.obterEstado());
                this.roteador.navegar('agendar');
                obterPorId('nome').focus();
                break;

            case 'alternar': {
                const proximoStatus = item.status === 'AGENDADO' ? 'ATENDIDO' : 'AGENDADO';
                this.executarAcaoAssincrona(async () => {
                    await this.fachada.alterarStatusAgendamento(item.id, proximoStatus);
                    this.notificar(`Situação alterada para ${STATUS_AGENDAMENTO[proximoStatus]}.`);
                });
                break;
            }

            case 'cancelar':
                this.executarAcaoAssincrona(async () => {
                    await this.fachada.alterarStatusAgendamento(item.id, 'CANCELADO');
                    this.notificar('Agendamento cancelado.');
                });
                break;

            case 'excluir':
                if (this.fachada.obterPagamentoDoAgendamento(item.id)) {
                    this.notificar('Estorne o pagamento registrado antes de excluir este agendamento.');
                    return;
                }
                ViewModalConfirmacao.abrir({
                    titulo: 'Excluir agendamento?',
                    descricao: `Deseja excluir permanentemente o agendamento de ${item.clienteNome} (${formatarDataBR(item.data)} às ${item.horario})?`,
                    rotuloConfirmar: 'Excluir definitivamente',
                    aoConfirmar: () => {
                        this.executarAcaoAssincrona(async () => {
                            await this.fachada.excluirAgendamento(item.id);
                            if (this.idEdicaoAgendamento === item.id) {
                                this.idEdicaoAgendamento = null;
                                ViewFormularioAgendamento.limpar(this.fachada.obterEstado());
                            }
                            this.notificar('Agendamento excluído.');
                        });
                    }
                });
                break;
        }
    }

    configurarEventosClientes() {
        const formCliente = obterPorId('form-cliente');
        formCliente.addEventListener('submit', async evento => {
            evento.preventDefault();
            const id = obterPorId('cliente-id').value || null;
            await this.executarAcaoAssincrona(async () => {
                await this.fachada.salvarCliente({
                    nome: obterPorId('cliente-nome').value,
                    telefone: obterPorId('cliente-telefone').value,
                    email: obterPorId('cliente-email').value,
                    observacoes: obterPorId('cliente-observacoes').value
                }, id);
                formCliente.reset();
                obterPorId('cliente-id').value = '';
                this.notificar(id ? 'Cliente atualizado.' : 'Cliente cadastrado.');
            }, 'mensagens-cliente', formCliente);
        });

        formCliente.addEventListener('reset', () => {
            obterPorId('cliente-id').value = '';
            limparErrosFormulario('mensagens-cliente', formCliente);
        });

        obterPorId('busca-cadastro').addEventListener('input', () => ViewClientes.renderizar(this.fachada.obterEstado()));

        obterPorId('lista-clientes').addEventListener('click', evento => {
            const botao = evento.target.closest('button[data-acao]');
            if (!botao || this.emExecucao) return;
            const cliente = this.fachada.obterEstado().clientes.find(c => c.id === botao.dataset.id);
            if (!cliente) return;

            switch (botao.dataset.acao) {
                case 'cliente-agendar':
                    this.iniciarNovoAgendamentoComContexto({ clienteId: cliente.id });
                    break;
                case 'cliente-historico':
                    ViewClientes.historicoAbertoId = ViewClientes.historicoAbertoId === cliente.id ? null : cliente.id;
                    ViewClientes.renderizar(this.fachada.obterEstado());
                    break;
                case 'cliente-editar':
                    obterPorId('cliente-id').value = cliente.id;
                    obterPorId('cliente-nome').value = cliente.nome;
                    obterPorId('cliente-telefone').value = cliente.telefone;
                    obterPorId('cliente-email').value = cliente.email || '';
                    obterPorId('cliente-observacoes').value = cliente.observacoes || '';
                    obterPorId('cliente-nome').focus();
                    break;
                case 'cliente-excluir':
                    ViewModalConfirmacao.abrir({
                        titulo: 'Excluir cliente?',
                        descricao: `Deseja excluir o cadastro de ${cliente.nome}? A exclusão é permitida apenas quando não há agendamentos vinculados.`,
                        rotuloConfirmar: 'Excluir cliente',
                        aoConfirmar: () => {
                            this.executarAcaoAssincrona(async () => {
                                await this.fachada.excluirCliente(cliente.id);
                                this.notificar('Cliente excluído.');
                            });
                        }
                    });
                    break;
            }
        });
    }

    configurarEventosServicos() {
        const formServico = obterPorId('form-servico');
        formServico.addEventListener('submit', async evento => {
            evento.preventDefault();
            const id = obterPorId('servico-id').value || null;
            await this.executarAcaoAssincrona(async () => {
                await this.fachada.salvarServico({
                    nome: obterPorId('servico-nome').value,
                    categoria: obterPorId('servico-categoria').value,
                    precoCentavos: reaisParaCentavos(obterPorId('servico-preco').value),
                    duracaoMinutos: Number(obterPorId('servico-duracao').value)
                }, id);
                formServico.reset();
                obterPorId('servico-id').value = '';
                this.notificar(id ? 'Serviço atualizado.' : 'Serviço cadastrado.');
            }, 'mensagens-servico', formServico);
        });

        formServico.addEventListener('reset', () => {
            obterPorId('servico-id').value = '';
            limparErrosFormulario('mensagens-servico', formServico);
        });

        obterPorId('busca-servico').addEventListener('input', () => ViewServicos.renderizar(this.fachada.obterEstado()));
        obterPorId('filtro-servico-ativo').addEventListener('change', () => ViewServicos.renderizar(this.fachada.obterEstado()));

        obterPorId('lista-servicos').addEventListener('click', evento => {
            const botao = evento.target.closest('button[data-acao]');
            if (!botao || this.emExecucao) return;
            const servico = this.fachada.obterEstado().servicos.find(s => s.id === botao.dataset.id);
            if (!servico) return;

            if (botao.dataset.acao === 'servico-editar') {
                obterPorId('servico-id').value = servico.id;
                obterPorId('servico-nome').value = servico.nome;
                obterPorId('servico-categoria').value = servico.categoria;
                obterPorId('servico-preco').value = centavosParaInput(servico.precoCentavos);
                obterPorId('servico-duracao').value = String(servico.duracaoMinutos);
                obterPorId('servico-nome').focus();
            } else if (botao.dataset.acao === 'servico-alternar') {
                this.executarAcaoAssincrona(async () => {
                    await this.fachada.alternarAtivoServico(servico.id);
                    this.notificar(servico.ativo ? 'Serviço desativado.' : 'Serviço reativado.');
                });
            }
        });

        const formAdicional = obterPorId('form-adicional');
        formAdicional.addEventListener('submit', async evento => {
            evento.preventDefault();
            const id = obterPorId('adicional-id').value || null;
            await this.executarAcaoAssincrona(async () => {
                await this.fachada.salvarAdicional({
                    nome: obterPorId('adicional-nome').value,
                    precoCentavos: reaisParaCentavos(obterPorId('adicional-preco').value),
                    duracaoMinutos: Number(obterPorId('adicional-duracao').value)
                }, id);
                formAdicional.reset();
                obterPorId('adicional-id').value = '';
                this.notificar(id ? 'Adicional atualizado.' : 'Adicional cadastrado.');
            }, 'mensagens-adicional', formAdicional);
        });

        formAdicional.addEventListener('reset', () => {
            obterPorId('adicional-id').value = '';
            limparErrosFormulario('mensagens-adicional', formAdicional);
        });

        obterPorId('lista-extras').addEventListener('click', evento => {
            const botao = evento.target.closest('button[data-acao]');
            if (!botao || this.emExecucao) return;
            const extra = this.fachada.obterEstado().adicionais.find(a => a.id === botao.dataset.id);
            if (!extra) return;

            if (botao.dataset.acao === 'adicional-editar') {
                obterPorId('adicional-id').value = extra.id;
                obterPorId('adicional-nome').value = extra.nome;
                obterPorId('adicional-preco').value = centavosParaInput(extra.precoCentavos);
                obterPorId('adicional-duracao').value = String(extra.duracaoMinutos);
                obterPorId('adicional-nome').focus();
            } else if (botao.dataset.acao === 'adicional-alternar') {
                this.executarAcaoAssincrona(async () => {
                    await this.fachada.alternarAtivoAdicional(extra.id);
                    this.notificar(extra.ativo ? 'Adicional desativado.' : 'Adicional reativado.');
                });
            }
        });
    }

    configurarEventosEquipe() {
        const formEquipe = obterPorId('form-equipe');
        formEquipe.addEventListener('submit', async evento => {
            evento.preventDefault();
            const id = obterPorId('equipe-id').value || null;
            await this.executarAcaoAssincrona(async () => {
                await this.fachada.salvarProfissional({
                    nome: obterPorId('equipe-nome').value,
                    especialidade: obterPorId('equipe-especialidade').value,
                    categoria: obterPorId('equipe-categoria').value,
                    disponibilidade: obterPorId('equipe-disponibilidade').value
                }, id);
                formEquipe.reset();
                obterPorId('equipe-id').value = '';
                this.notificar(id ? 'Profissional atualizado.' : 'Profissional cadastrado.');
            }, 'mensagens-equipe', formEquipe);
        });

        formEquipe.addEventListener('reset', () => {
            obterPorId('equipe-id').value = '';
            limparErrosFormulario('mensagens-equipe', formEquipe);
        });

        obterPorId('lista-equipe').addEventListener('click', evento => {
            const botao = evento.target.closest('button[data-acao]');
            if (!botao || this.emExecucao) return;
            const prof = this.fachada.obterEstado().profissionais.find(p => p.id === botao.dataset.id);
            if (!prof) return;

            switch (botao.dataset.acao) {
                case 'equipe-atendimentos':
                    obterPorId('busca-cliente').value = '';
                    obterPorId('filtro-modalidade').value = '';
                    obterPorId('filtro-status').value = '';
                    obterPorId('filtro-data').value = '';
                    ViewAgenda.atualizarFiltroProfissional(this.fachada.obterEstado().profissionais);
                    obterPorId('filtro-profissional').value = prof.id;
                    ViewAgenda.renderizar(this.fachada.obterEstado());
                    this.roteador.navegar('agenda');
                    break;
                case 'equipe-editar':
                    obterPorId('equipe-id').value = prof.id;
                    obterPorId('equipe-nome').value = prof.nome;
                    obterPorId('equipe-especialidade').value = prof.especialidade || '';
                    obterPorId('equipe-categoria').value = prof.categoria;
                    obterPorId('equipe-disponibilidade').value = prof.disponibilidade || '';
                    obterPorId('equipe-nome').focus();
                    break;
                case 'equipe-alternar':
                    this.executarAcaoAssincrona(async () => {
                        await this.fachada.alternarAtivoProfissional(prof.id);
                        this.notificar(prof.ativo ? 'Profissional desativado.' : 'Profissional reativado.');
                    });
                    break;
                case 'equipe-excluir':
                    ViewModalConfirmacao.abrir({
                        titulo: 'Excluir profissional?',
                        descricao: `Deseja excluir ${prof.nome} da equipe? A exclusão é permitida apenas sem agendamentos vinculados.`,
                        rotuloConfirmar: 'Excluir profissional',
                        aoConfirmar: () => {
                            this.executarAcaoAssincrona(async () => {
                                await this.fachada.excluirProfissional(prof.id);
                                this.notificar('Profissional excluído.');
                            });
                        }
                    });
                    break;
            }
        });
    }

    configurarEventosFinanceiro() {
        for (const id of ['fin-data-inicio', 'fin-data-fim', 'fin-forma']) {
            obterPorId(id).addEventListener('change', () => ViewFinanceiro.renderizar(this.fachada.obterEstado()));
        }

        obterPorId('btn-limpar-fin').addEventListener('click', () => {
            obterPorId('fin-data-inicio').value = '';
            obterPorId('fin-data-fim').value = '';
            obterPorId('fin-forma').value = '';
            ViewFinanceiro.renderizar(this.fachada.obterEstado());
        });

        obterPorId('btn-exportar-financeiro').addEventListener('click', () => this.exportarCsvFinanceiro());

        obterPorId('lista-financeiro').addEventListener('click', evento => {
            const botao = evento.target.closest('button[data-acao]');
            if (!botao || this.emExecucao) return;

            if (botao.dataset.acao === 'fin-pagar') {
                const linha = botao.closest('.linha-cadastro');
                const select = linha ? linha.querySelector('select[data-forma-select]') : null;
                const forma = select ? select.value : 'PIX';
                this.executarAcaoAssincrona(async () => {
                    await this.fachada.registrarPagamento(botao.dataset.id, forma);
                    this.notificar('Pagamento registrado.');
                });
            } else if (botao.dataset.acao === 'fin-estornar') {
                const pagamentoId = botao.dataset.id;
                ViewModalConfirmacao.abrir({
                    titulo: 'Estornar registro de pagamento?',
                    descricao: 'Esta ação remove o registro de pagamento deste atendimento no controle interno. Nenhuma transação bancária real é executada.',
                    rotuloConfirmar: 'Confirmar estorno',
                    aoConfirmar: () => {
                        this.executarAcaoAssincrona(async () => {
                            await this.fachada.removerPagamento(pagamentoId);
                            this.notificar('Registro de pagamento estornado.');
                        });
                    }
                });
            }
        });
    }

    async iniciar() {
        ViewFormularioAgendamento.montarCategoriasProfissional();
        this.configurarEventos();
        this.aplicarTema(this.preferencias.obterTema());
        obterPorId('data-hoje').textContent = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long' }).format(new Date());

        if (CONFIGURACAO.modoApi === 'http') {
            obterPorId('aviso-origem-dados').textContent = `Conectado à API em ${CONFIGURACAO.apiBaseUrl}.`;
        }

        this.roteador.iniciar();

        this.definirCarregamento(true);
        try {
            await this.fachada.carregarTudo();
            this.armazenamentoDisponivel = true;
            ViewFormularioAgendamento.limpar(this.fachada.obterEstado());
            this.renderizarTudo();
        } catch (erro) {
            this.armazenamentoDisponivel = false;
            const mensagem = erro instanceof ErroAplicacao ? erro.message : 'Armazenamento indisponível.';
            this.notificar(`Armazenamento indisponível: ${mensagem}`);
            this.renderizarTudo();
        } finally {
            this.definirCarregamento(false);
        }
    }
}

function iniciarAplicacao() {
    const adaptadorApi = criarAdaptadorApi(CONFIGURACAO);
    const fachada = new FachadaBarbearia(adaptadorApi);
    const preferencias = new RepositorioPreferencias(obterArmazenamentoSeguro(), CONFIGURACAO.chavesArmazenamento.tema);
    const controlador = new ControladorAplicacao(fachada, preferencias);
    controlador.iniciar();
}

iniciarAplicacao();
