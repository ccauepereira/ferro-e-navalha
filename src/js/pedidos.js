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

function obterRotuloPrioridade(nivel) {
    if (nivel >= 4) return `Urgente (${nivel}/5)`;
    if (nivel >= 2) return `Padrão (${nivel}/5)`;
    return `Flexível (${nivel}/5)`;
}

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

    criarCartaoAgendamento(item, temPagamento) {
        const cartao = criarElemento('article', undefined, 'linha-agendamento');
        cartao.setAttribute('aria-label', `Agendamento de ${item.clienteNome}, ${formatarDataBR(item.data)} às ${item.horario}`);
        cartao.dataset.subtotalCentavos = String(item.valorCentavos);
        cartao.classList.toggle('concluido', item.status === 'ATENDIDO');

        const tdHorario = criarElemento('div', undefined, 'celula-agendamento');
        const fimTexto = minutosParaHora(horaParaMinutos(item.horario) + (item.duracaoMinutos || CONFIGURACAO.expediente.duracaoPadraoMinutos));
        tdHorario.appendChild(criarElemento('strong', item.horario, 'numero'));
        tdHorario.appendChild(criarElemento('small', `${formatarDataBR(item.data)} · até ${fimTexto}`));

        const tdCliente = criarElemento('div', undefined, 'celula-agendamento');
        tdCliente.appendChild(criarElemento('strong', item.clienteNome));
        tdCliente.appendChild(criarElemento('small', `${item.servicoNome} · ${MODALIDADES[item.modalidade] || item.modalidade} · ${item.quantidade} vaga(s)`));
        const prioridade = criarElemento('span', obterRotuloPrioridade(item.prioridade), 'indicador-prioridade');
        if (item.prioridade >= 4) prioridade.classList.add('prioridade-alta');
        tdCliente.appendChild(prioridade);
        if (item.telefone) {
            tdCliente.appendChild(criarElemento('small', item.telefone));
        }
        if (item.adicionaisNomes && item.adicionaisNomes.length > 0) {
            tdCliente.appendChild(criarElemento('small', `Extras: ${item.adicionaisNomes.join(', ')}`));
        }
        if (item.observacoes) {
            tdCliente.appendChild(criarElemento('small', `Obs.: ${item.observacoes}`));
        }

        const tdProfissional = criarElemento('div', undefined, 'celula-agendamento');
        const categoriaRotulo = CATEGORIAS_PROFISSIONAL[item.categoriaProfissional]?.rotulo || item.categoriaProfissional;
        tdProfissional.appendChild(criarElemento('strong', item.profissionalNome || 'Não definido'));
        tdProfissional.appendChild(criarElemento('small', `Categoria ${categoriaRotulo}`));

        const tdValor = criarElemento('div', undefined, 'celula-agendamento');
        tdValor.appendChild(criarElemento('strong', formatarMoeda(item.valorCentavos), 'numero'));
        if (temPagamento) {
            tdValor.appendChild(criarElemento('small', 'Pago'));
        }

        const tdStatus = criarElemento('div', undefined, 'celula-agendamento');
        const badge = criarElemento('span', STATUS_AGENDAMENTO[item.status] || item.status, 'status');
        badge.dataset.status = item.status;
        tdStatus.appendChild(badge);

        const tdAcoes = criarElemento('div', undefined, 'celula-agendamento');
        const acoes = criarElemento('div', undefined, 'acoes-linha');
        acoes.appendChild(criarBotaoAcao('editar', 'Editar', item.id));
        acoes.appendChild(criarBotaoAcao(
            'alternar',
            item.status === 'ATENDIDO' ? 'Reabrir' : (item.status === 'CANCELADO' ? 'Reativar' : 'Concluir'),
            item.id
        ));
        if (item.status === 'AGENDADO') {
            acoes.appendChild(criarBotaoAcao('cancelar', 'Cancelar', item.id));
        }
        acoes.appendChild(criarBotaoAcao('excluir', 'Excluir', item.id, 'perigo'));
        tdAcoes.appendChild(acoes);

        cartao.appendChild(tdHorario);
        cartao.appendChild(tdCliente);
        cartao.appendChild(tdProfissional);
        cartao.appendChild(tdValor);
        cartao.appendChild(tdStatus);
        cartao.appendChild(tdAcoes);
        return cartao;
    },

    atualizarResumoDom() {
        const linhas = [...document.querySelectorAll('#lista-reservas article[data-subtotal-centavos]')];
        const total = linhas.reduce((soma, linha) => soma + Number(linha.dataset.subtotalCentavos || 0), 0);
        obterPorId('resultado').textContent = `${linhas.length} agendamento(s) · Total: ${formatarMoeda(total)}`;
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

        const lista = obterPorId('lista-reservas');
        lista.replaceChildren();
        for (const item of visiveis) {
            lista.appendChild(this.criarCartaoAgendamento(item, idsPagos.has(item.id)));
        }
        this.atualizarResumoDom();
        obterPorId('lista-vazia').hidden = visiveis.length > 0;
        obterPorId('texto-vazio').textContent = estado.agendamentos.length > 0
            ? 'Nenhum agendamento corresponde aos filtros aplicados.'
            : 'Registre o primeiro atendimento na página Agendar.';

        this.renderizarGradeHorarios(estado, filtros);
    }
};
