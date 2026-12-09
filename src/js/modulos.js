/* ==========================================================================
   VIEWS DOS MÓDULOS DE GESTÃO: CLIENTES, SERVIÇOS, EQUIPE E FINANCEIRO
   ========================================================================== */

const ViewClientes = {
    historicoAbertoId: null,

    obterHistorico(cliente, agendamentos) {
        const telLimpo = cliente.telefone.replace(/\D/g, '');
        return agendamentos
            .filter(ag => ag.clienteId === cliente.id || (!ag.clienteId && telLimpo && ag.telefone.replace(/\D/g, '') === telLimpo))
            .slice()
            .sort(ESTRATEGIAS_ORDENACAO.horario)
            .reverse();
    },

    renderizar(estado) {
        const termo = normalizarTexto(obterPorId('busca-cadastro').value);
        const filtrados = estado.clientes.filter(c =>
            normalizarTexto(`${c.nome} ${c.telefone} ${c.email}`).includes(termo)
        );

        const linhas = filtrados.map(cliente => {
            const historico = this.obterHistorico(cliente, estado.agendamentos);
            const concluidos = historico.filter(h => h.status === 'ATENDIDO').length;
            const contato = [
                cliente.telefone || 'Sem telefone',
                cliente.email || null,
                `${historico.length} reserva(s)`,
                `${concluidos} concluído(s)`
            ].filter(Boolean).join(' · ');

            const linha = criarElemento('div', undefined, 'linha-cadastro');
            const info = criarElemento('div');
            info.append(criarElemento('strong', cliente.nome), criarElemento('small', contato));
            if (cliente.observacoes) {
                info.append(criarElemento('small', `Obs.: ${cliente.observacoes}`));
            }

            const acoes = criarElemento('div', undefined, 'acoes-linha');
            acoes.append(
                criarBotaoAcao('cliente-agendar', 'Agendar', cliente.id),
                criarBotaoAcao('cliente-historico', this.historicoAbertoId === cliente.id ? 'Ocultar histórico' : 'Histórico', cliente.id),
                criarBotaoAcao('cliente-editar', 'Editar', cliente.id),
                criarBotaoAcao('cliente-excluir', 'Excluir', cliente.id, 'perigo')
            );

            linha.append(info, acoes);

            if (this.historicoAbertoId === cliente.id) {
                const bloco = criarElemento('div', undefined, 'historico-inline');
                bloco.append(criarElemento('strong', `Histórico de atendimentos (${historico.length})`));
                if (historico.length === 0) {
                    bloco.append(criarElemento('p', 'Nenhum atendimento registrado para este cliente.', 'ajuda'));
                } else {
                    const lista = criarElemento('ul');
                    for (const item of historico) {
                        const texto = `${formatarDataBR(item.data)} ${item.horario} — ${item.servicoNome} (${STATUS_AGENDAMENTO[item.status]}) · ${formatarMoeda(item.valorCentavos)}`;
                        lista.append(criarElemento('li', texto));
                    }
                    bloco.append(lista);
                }
                linha.append(bloco);
            }

            return linha;
        });

        preencherListaSimples('lista-clientes', linhas, 'Nenhum cliente cadastrado.');
    }
};

const ViewServicos = {
    renderizar(estado) {
        this.renderizarServicos(estado);
        this.renderizarAdicionais(estado.adicionais);
    },

    renderizarServicos(estado) {
        const termo = normalizarTexto(obterPorId('busca-servico').value);
        const filtroAtivo = obterPorId('filtro-servico-ativo').value;

        const servicosFiltrados = estado.servicos.filter(servico => {
            if (termo && !normalizarTexto(`${servico.nome} ${servico.categoria}`).includes(termo)) {
                return false;
            }
            if (filtroAtivo === 'ativos' && !servico.ativo) {
                return false;
            }
            if (filtroAtivo === 'inativos' && servico.ativo) {
                return false;
            }
            return true;
        });

        const linhasServicos = servicosFiltrados.map(servico => {
            const tr = criarElemento('tr');
            const concluidos = estado.agendamentos.filter(a => a.servicoId === servico.id && a.status === 'ATENDIDO').length;

            tr.append(
                criarElemento('td', servico.nome),
                criarElemento('td', servico.categoria),
                criarElemento('td', `${servico.duracaoMinutos} min`, 'numero'),
                criarElemento('td', formatarMoeda(servico.precoCentavos), 'numero')
            );

            const tdSituacao = criarElemento('td');
            const status = criarElemento('span', servico.ativo ? 'Ativo' : 'Inativo', 'status');
            status.dataset.status = servico.ativo ? 'ATIVO' : 'INATIVO';
            tdSituacao.append(status);
            tr.append(tdSituacao);

            tr.append(criarElemento('td', String(concluidos), 'numero'));

            const tdAcoes = criarElemento('td');
            const acoes = criarElemento('div', undefined, 'acoes-linha');
            acoes.append(
                criarBotaoAcao('servico-editar', 'Editar', servico.id),
                criarBotaoAcao('servico-alternar', servico.ativo ? 'Desativar' : 'Ativar', servico.id, servico.ativo ? 'perigo' : '')
            );
            tdAcoes.append(acoes);
            tr.append(tdAcoes);

            return tr;
        });

        if (linhasServicos.length === 0) {
            const tr = criarElemento('tr');
            const td = criarElemento('td', 'Nenhum serviço encontrado.', 'aviso-local');
            td.colSpan = 7;
            tr.append(td);
            obterPorId('lista-servicos').replaceChildren(tr);
            return;
        }
        obterPorId('lista-servicos').replaceChildren(...linhasServicos);
    },

    renderizarAdicionais(adicionais) {
        const linhasExtras = adicionais.map(extra => {
            const linha = criarElemento('div', undefined, 'linha-cadastro');
            const info = criarElemento('div');
            const precoTexto = extra.precoCentavos > 0 ? formatarMoeda(extra.precoCentavos) : 'Cortesia';
            const detalhes = `${precoTexto} · ${extra.duracaoMinutos} min · ${extra.ativo ? 'Ativo' : 'Inativo'}`;
            info.append(criarElemento('strong', extra.nome), criarElemento('small', detalhes));

            const acoes = criarElemento('div', undefined, 'acoes-linha');
            acoes.append(
                criarBotaoAcao('adicional-editar', 'Editar', extra.id),
                criarBotaoAcao('adicional-alternar', extra.ativo ? 'Desativar' : 'Ativar', extra.id, extra.ativo ? 'perigo' : '')
            );

            linha.append(info, acoes);
            return linha;
        });

        preencherListaSimples('lista-extras', linhasExtras, 'Nenhum cuidado extra cadastrado.');
    }
};

const ViewEquipe = {
    renderizar(estado) {
        const linhas = estado.profissionais.map(prof => {
            const pendentes = estado.agendamentos.filter(a => a.profissionalId === prof.id && a.status === 'AGENDADO').length;
            const concluidos = estado.agendamentos.filter(a => a.profissionalId === prof.id && a.status === 'ATENDIDO').length;
            const cat = CATEGORIAS_PROFISSIONAL[prof.categoria]?.rotulo || prof.categoria;
            const linhaDetalhes = [
                cat,
                prof.especialidade || 'Especialidade geral',
                prof.disponibilidade,
                prof.ativo ? 'Ativo' : 'Inativo',
                `${pendentes} pendente(s)`,
                `${concluidos} concluído(s)`
            ].filter(Boolean).join(' · ');

            const linha = criarElemento('div', undefined, 'linha-cadastro');
            const info = criarElemento('div');
            info.append(criarElemento('strong', prof.nome), criarElemento('small', linhaDetalhes));

            const acoes = criarElemento('div', undefined, 'acoes-linha');
            acoes.append(
                criarBotaoAcao('equipe-atendimentos', 'Atendimentos', prof.id),
                criarBotaoAcao('equipe-editar', 'Editar', prof.id),
                criarBotaoAcao('equipe-alternar', prof.ativo ? 'Desativar' : 'Ativar', prof.id),
                criarBotaoAcao('equipe-excluir', 'Excluir', prof.id, 'perigo')
            );

            linha.append(info, acoes);
            return linha;
        });

        preencherListaSimples('lista-equipe', linhas, 'Cadastre o primeiro profissional da equipe.');
    }
};

const ViewFinanceiro = {
    lerFiltros() {
        return {
            dataInicio: obterPorId('fin-data-inicio').value,
            dataFim: obterPorId('fin-data-fim').value,
            forma: obterPorId('fin-forma').value
        };
    },

    filtrarAgendamentosPeriodo(estado, filtros) {
        return estado.agendamentos.filter(item =>
            (!filtros.dataInicio || item.data >= filtros.dataInicio) &&
            (!filtros.dataFim || item.data <= filtros.dataFim)
        );
    },

    filtrarAtendimentos(estado, filtros, mapaPagamentos = new Map(estado.pagamentos.map(p => [p.agendamentoId, p]))) {
        return this.filtrarAgendamentosPeriodo(estado, filtros)
            .filter(item => item.status === 'ATENDIDO')
            .filter(item => {
                const pag = mapaPagamentos.get(item.id);
                if (filtros.forma === 'PENDENTE') {
                    return !pag;
                }
                if (filtros.forma) {
                    return pag && pag.formaPagamento === filtros.forma;
                }
                return true;
            });
    },

    renderizar(estado) {
        const filtros = this.lerFiltros();
        const noPeriodo = this.filtrarAgendamentosPeriodo(estado, filtros);
        const resumo = CalculadoraDominio.calcularResumoFinanceiro(noPeriodo, estado.pagamentos);
        const mapaPagamentos = new Map(estado.pagamentos.map(p => [p.agendamentoId, p]));

        obterPorId('fin-previsto').textContent = formatarMoeda(resumo.previstoCentavos);
        obterPorId('fin-recebido').textContent = formatarMoeda(resumo.recebidoCentavos);
        obterPorId('fin-pendente').textContent = formatarMoeda(resumo.pendenteCentavos);
        obterPorId('fin-ticket-medio').textContent = formatarMoeda(resumo.ticketMedioCentavos);
        obterPorId('fin-qtd').textContent = String(resumo.quantidadePagamentos);

        const atendidos = this.filtrarAtendimentos(estado, filtros, mapaPagamentos)
            .slice()
            .sort(ESTRATEGIAS_ORDENACAO.horario)
            .reverse();

        const linhas = atendidos.map(item => {
            const pagamento = mapaPagamentos.get(item.id);
            const linha = criarElemento('div', undefined, 'linha-cadastro');
            const info = criarElemento('div');
            info.append(
                criarElemento('strong', `${item.clienteNome} · ${formatarMoeda(item.valorCentavos)}`),
                criarElemento(
                    'small',
                    `${formatarDataBR(item.data)} às ${item.horario} · ${item.servicoNome} · ${
                        pagamento ? `Recebido via ${FORMAS_PAGAMENTO[pagamento.formaPagamento] || pagamento.formaPagamento}` : 'Pagamento pendente'
                    }`
                )
            );

            const acoes = criarElemento('div', undefined, 'acoes-linha');
            if (pagamento) {
                acoes.append(criarBotaoAcao('fin-estornar', 'Estornar registro', pagamento.id, 'perigo'));
            } else {
                const select = criarElemento('select');
                select.dataset.formaSelect = item.id;
                select.setAttribute('aria-label', `Forma de pagamento de ${item.clienteNome}`);
                for (const [codigo, rotulo] of Object.entries(FORMAS_PAGAMENTO)) {
                    const op = criarElemento('option', rotulo);
                    op.value = codigo;
                    select.append(op);
                }
                acoes.append(select, criarBotaoAcao('fin-pagar', 'Registrar pagamento', item.id, 'primario'));
            }

            linha.append(info, acoes);
            return linha;
        });

        preencherListaSimples('lista-financeiro', linhas, 'Nenhum atendimento concluído encontrado no período selecionado.');
    }
};
