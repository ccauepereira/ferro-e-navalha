/* ==========================================================================
   VIEW DA AGENDA (#/agenda) E MODAL PRÓPRIA DE CONFIRMAÇÃO (<dialog>)
   Refatorado de src/js/pedidos.js (substituindo cartões Byte Burger pela tabela V3).
   ========================================================================== */

const ViewModalConfirmacao = {
    acaoConfirmada: null,
    elementoRetorno: null,

    abrir({ titulo, descricao, rotuloConfirmar = 'Confirmar', aoConfirmar }) {
        this.elementoRetorno = document.activeElement;
        this.acaoConfirmada = aoConfirmar;
        obterPorId('titulo-modal').textContent = titulo;
        obterPorId('texto-modal').textContent = descricao;
        obterPorId('btn-confirmar-remocao').textContent = rotuloConfirmar;
        obterPorId('modal-confirmacao').showModal();
    },

    fechar() {
        const modal = obterPorId('modal-confirmacao');
        if (modal.open) {
            modal.close();
        }
    },

    configurar() {
        const modal = obterPorId('modal-confirmacao');
        obterPorId('btn-cancelar-remocao').addEventListener('click', () => this.fechar());
        obterPorId('btn-confirmar-remocao').addEventListener('click', () => {
            const callback = this.acaoConfirmada;
            this.acaoConfirmada = null;
            this.fechar();
            if (callback) {
                callback();
            }
        });
        modal.addEventListener('close', () => {
            this.acaoConfirmada = null;
            if (this.elementoRetorno && document.contains(this.elementoRetorno)) {
                this.elementoRetorno.focus();
            }
            this.elementoRetorno = null;
        });
    }
};

const ViewAgenda = {
    lerFiltros() {
        return {
            busca: obterPorId('busca-cliente').value,
            profissionalId: obterPorId('filtro-profissional').value,
            modalidade: obterPorId('filtro-modalidade').value,
            status: obterPorId('filtro-status').value,
            data: obterPorId('filtro-data').value,
            ordem: obterPorId('ordenar-lista').value
        };
    },

    atualizarFiltroProfissional(profissionais) {
        preencherOpcoesSelect(
            obterPorId('filtro-profissional'),
            profissionais,
            prof => ({
                valor: prof.id,
                rotulo: `${prof.nome}${prof.ativo ? '' : ' (inativo)'}`
            })
        );
    },

    criarLinhaTabela(item, temPagamento) {
        const linha = criarElemento('tr');

        const tdHorario = criarElemento('td');
        const fimTexto = minutosParaHora(horaParaMinutos(item.horario) + (item.duracaoMinutos || CONFIGURACAO.expediente.duracaoPadraoMinutos));
        tdHorario.append(
            criarElemento('strong', item.horario, 'numero'),
            criarElemento('small', `${formatarDataBR(item.data)} · até ${fimTexto}`)
        );

        const tdCliente = criarElemento('td');
        tdCliente.append(
            criarElemento('strong', item.clienteNome),
            criarElemento('small', `${item.servicoNome} · ${MODALIDADES[item.modalidade] || item.modalidade} · ${item.quantidade} vaga(s) · prioridade ${item.prioridade}/5`)
        );
        if (item.telefone) {
            tdCliente.append(criarElemento('small', item.telefone));
        }
        if (item.adicionaisNomes && item.adicionaisNomes.length > 0) {
            tdCliente.append(criarElemento('small', `Extras: ${item.adicionaisNomes.join(', ')}`));
        }
        if (item.observacoes) {
            tdCliente.append(criarElemento('small', `Obs.: ${item.observacoes}`));
        }

        const tdProfissional = criarElemento('td');
        const categoriaRotulo = CATEGORIAS_PROFISSIONAL[item.categoriaProfissional]?.rotulo || item.categoriaProfissional;
        tdProfissional.append(
            criarElemento('strong', item.profissionalNome || 'Não definido'),
            criarElemento('small', `Categoria ${categoriaRotulo}`)
        );

        const tdValor = criarElemento('td');
        tdValor.append(criarElemento('strong', formatarMoeda(item.valorCentavos), 'numero'));
        if (temPagamento) {
            tdValor.append(criarElemento('small', 'Pago'));
        }

        const tdStatus = criarElemento('td');
        const badge = criarElemento('span', STATUS_AGENDAMENTO[item.status] || item.status, 'status');
        badge.dataset.status = item.status;
        tdStatus.append(badge);

        const tdAcoes = criarElemento('td');
        const acoes = criarElemento('div', undefined, 'acoes-linha');
        acoes.append(
            criarBotaoAcao('editar', 'Editar', item.id),
            criarBotaoAcao(
                'alternar',
                item.status === 'ATENDIDO' ? 'Reabrir' : (item.status === 'CANCELADO' ? 'Reativar' : 'Concluir'),
                item.id
            )
        );
        if (item.status === 'AGENDADO') {
            acoes.append(criarBotaoAcao('cancelar', 'Cancelar', item.id));
        }
        acoes.append(criarBotaoAcao('excluir', 'Excluir', item.id, 'perigo'));
        tdAcoes.append(acoes);

        linha.append(tdHorario, tdCliente, tdProfissional, tdValor, tdStatus, tdAcoes);
        return linha;
    },

    renderizarGradeHorarios(estado, filtros) {
        const dataReferencia = filtros.data || hojeISO();
        const profissional = estado.profissionais.find(p => p.id === filtros.profissionalId) || null;
        const slots = CalculadoraDominio.calcularGradeHorarios(dataReferencia, filtros.profissionalId, estado.agendamentos);
        const livres = slots.filter(slot => !slot.ocupado).length;

        const alvoTexto = profissional ? ` · ${profissional.nome}` : ' · visão geral da barbearia';
        obterPorId('subtitulo-grade-horarios').textContent =
            `${formatarDataBR(dataReferencia)}${alvoTexto} · ${livres} de ${slots.length} faixa(s) livres (clique para agendar)`;

        const botoes = slots.map(slot => {
            const botao = criarElemento('button', slot.horario, 'slot-horario');
            botao.type = 'button';
            botao.dataset.acao = 'agendar-horario';
            botao.dataset.data = dataReferencia;
            botao.dataset.horario = slot.horario;
            botao.dataset.profissionalId = filtros.profissionalId || '';
            botao.dataset.ocupado = String(slot.ocupado);
            if (slot.ocupado) {
                botao.disabled = true;
                botao.setAttribute('aria-label', `Horário ${slot.horario} ocupado`);
            } else {
                botao.setAttribute('aria-label', `Agendar para ${formatarDataBR(dataReferencia)} às ${slot.horario}`);
            }
            return botao;
        });

        obterPorId('grade-horarios-lista').replaceChildren(...botoes);
    },

    renderizar(estado) {
        this.atualizarFiltroProfissional(estado.profissionais);
        const filtros = this.lerFiltros();
        const visiveis = filtrarEOrdenarAgendamentos(estado.agendamentos, filtros);
        const idsPagos = new Set(estado.pagamentos.map(p => p.agendamentoId));

        obterPorId('lista-reservas').replaceChildren(
            ...visiveis.map(item => this.criarLinhaTabela(item, idsPagos.has(item.id)))
        );
        obterPorId('resultado').textContent = `${visiveis.length} de ${estado.agendamentos.length} agendamento(s)`;
        obterPorId('lista-vazia').hidden = visiveis.length > 0;
        obterPorId('texto-vazio').textContent = estado.agendamentos.length > 0
            ? 'Nenhum agendamento corresponde aos filtros aplicados.'
            : 'Registre o primeiro atendimento na página Agendar.';

        this.renderizarGradeHorarios(estado, filtros);
    }
};
