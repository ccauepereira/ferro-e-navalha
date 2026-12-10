/* ==========================================================================
   VIEW DO FORMULÁRIO DE AGENDAMENTO (#/agendar)
   Refatorado de src/js/formulario.js (corrigindo seletores legados Byte Burger).
   ========================================================================== */

const ViewFormularioAgendamento = {
    montarCategoriasProfissional() {
        const container = obterPorId('profissionais');
        container.replaceChildren();
        for (const cat of Object.values(CATEGORIAS_PROFISSIONAL)) {
            const label = criarElemento('label', undefined, 'opcao');
            const input = criarElemento('input');
            input.type = 'radio';
            input.name = 'profissional';
            input.value = cat.codigo;
            input.required = true;
            input.dataset.preco = (cat.adicionalCentavos / 100).toFixed(2);

            const rotuloValor = cat.adicionalCentavos > 0
                ? `+ ${formatarMoeda(cat.adicionalCentavos)}`
                : 'Incluso';
            label.append(input, criarElemento('span', cat.rotulo), criarElemento('span', rotuloValor, 'valor'));
            container.append(label);
        }
    },

    sincronizarOpcoes(estado, itemEmEdicao = null) {
        preencherOpcoesSelect(
            obterPorId('cliente-cadastrado'),
            estado.clientes,
            cliente => ({
                valor: cliente.id,
                rotulo: cliente.telefone ? `${cliente.nome} (${cliente.telefone})` : cliente.nome
            })
        );

        const selectServico = obterPorId('servico');
        const servicoAtual = itemEmEdicao ? itemEmEdicao.servicoId : selectServico.value;
        const servicosVisiveis = estado.servicos.filter(s => s.ativo || s.id === servicoAtual);
        preencherOpcoesSelect(
            selectServico,
            servicosVisiveis,
            servico => ({
                valor: servico.id,
                rotulo: `${servico.nome}${servico.ativo ? '' : ' [Inativo]'} — ${formatarMoeda(servico.precoCentavos)} (${servico.duracaoMinutos} min)`,
                dataset: {
                    preco: (servico.precoCentavos / 100).toFixed(2),
                    duracao: String(servico.duracaoMinutos)
                }
            }),
            servicoAtual
        );

        const selectBarbeiro = obterPorId('barbeiro');
        const barbeiroAtual = itemEmEdicao ? (itemEmEdicao.profissionalId || '') : selectBarbeiro.value;
        const barbeirosVisiveis = estado.profissionais.filter(p => p.ativo || p.id === barbeiroAtual);
        preencherOpcoesSelect(
            selectBarbeiro,
            barbeirosVisiveis,
            prof => {
                const cat = CATEGORIAS_PROFISSIONAL[prof.categoria]?.rotulo || prof.categoria;
                return {
                    valor: prof.id,
                    rotulo: `${prof.nome} · ${cat}${prof.ativo ? '' : ' [Inativo]'}`
                };
            },
            barbeiroAtual
        );

        this.sincronizarAdicionais(estado.adicionais, itemEmEdicao);
    },

    sincronizarAdicionais(adicionais, itemEmEdicao = null) {
        const selecionadosExtras = itemEmEdicao
            ? new Set(itemEmEdicao.adicionaisIds)
            : new Set([...document.querySelectorAll('#form-reserva input[name="adicional"]:checked')].map(el => el.value));

        const containerExtras = obterPorId('adicionais');
        containerExtras.replaceChildren();
        for (const extra of adicionais) {
            if (!extra.ativo && !selecionadosExtras.has(extra.id)) {
                continue;
            }
            const label = criarElemento('label', undefined, 'opcao');
            const input = criarElemento('input');
            input.type = 'checkbox';
            input.name = 'adicional';
            input.value = extra.id;
            input.checked = selecionadosExtras.has(extra.id);
            input.dataset.preco = (extra.precoCentavos / 100).toFixed(2);
            input.dataset.duracao = String(extra.duracaoMinutos);

            const rotuloValor = extra.precoCentavos > 0 ? `+ ${formatarMoeda(extra.precoCentavos)}` : 'Cortesia';
            const textoExtra = extra.ativo ? extra.nome : `${extra.nome} [Inativo]`;
            label.append(input, criarElemento('span', textoExtra), criarElemento('span', rotuloValor, 'valor'));
            containerExtras.append(label);
        }
    },

    lerFormulario() {
        const form = obterPorId('form-reserva');
        const dados = new FormData(form);
        const radiosMarcados = [...form.querySelectorAll('input[type="radio"]:checked')];
        const adicionaisMarcados = [...form.querySelectorAll('input[name="adicional"]:checked')];
        return {
            clienteId: obterPorId('cliente-cadastrado').value || null,
            clienteNome: String(dados.get('nome') ?? '').trim(),
            telefone: String(dados.get('telefone') ?? '').trim(),
            salvarNovoCliente: obterPorId('salvar-novo-cliente').checked,
            servicoId: String(dados.get('servico') ?? ''),
            categoriaProfissional: radiosMarcados.find(input => input.name === 'profissional')?.value || '',
            profissionalId: String(dados.get('barbeiro') ?? '') || null,
            adicionaisIds: adicionaisMarcados.map(input => input.value),
            quantidade: Number(dados.get('quantidade')),
            prioridade: Number(dados.get('prioridade')),
            modalidade: radiosMarcados.find(input => input.name === 'modalidade')?.value || '',
            data: String(dados.get('data') ?? ''),
            horario: String(dados.get('horario') ?? ''),
            observacoes: String(dados.get('observacoes') ?? '').trim()
        };
    },

    preencherParaEdicao(item, estado) {
        this.sincronizarOpcoes(estado, item);
        obterPorId('cliente-cadastrado').value = item.clienteId || '';
        obterPorId('nome').value = item.clienteNome;
        obterPorId('telefone').value = item.telefone || '';
        obterPorId('salvar-novo-cliente').checked = false;
        obterPorId('servico').value = item.servicoId;
        obterPorId('barbeiro').value = item.profissionalId || '';
        obterPorId('quantidade').value = String(item.quantidade);
        obterPorId('prioridade').value = String(item.prioridade);
        obterPorId('data').value = item.data;
        obterPorId('horario').value = item.horario;
        obterPorId('observacoes').value = item.observacoes || '';

        for (const radio of document.querySelectorAll('#form-reserva input[type="radio"]')) {
            if (radio.name === 'profissional') {
                radio.checked = radio.value === item.categoriaProfissional;
            } else if (radio.name === 'modalidade') {
                radio.checked = radio.value === item.modalidade;
            }
        }
        for (const checkbox of document.querySelectorAll('#form-reserva input[name="adicional"]')) {
            checkbox.checked = item.adicionaisIds.includes(checkbox.value);
        }

        obterPorId('titulo-formulario').textContent = 'Editar agendamento';
        obterPorId('btn-adicionar').textContent = 'Salvar alterações';
        obterPorId('btn-cancelar-edicao').hidden = false;
        limparErrosFormulario('mensagens', obterPorId('form-reserva'));
        this.atualizarPrevia(estado);
    },

    limpar(estado) {
        obterPorId('form-reserva').reset();
        obterPorId('data').value = hojeISO();
        obterPorId('quantidade').value = '1';
        obterPorId('prioridade').value = '0';
        obterPorId('titulo-formulario').textContent = 'Novo agendamento';
        obterPorId('btn-adicionar').textContent = 'Registrar agendamento';
        obterPorId('btn-cancelar-edicao').hidden = true;
        this.sincronizarOpcoes(estado, null);
        limparErrosFormulario('mensagens', obterPorId('form-reserva'));
        this.atualizarPrevia(estado);
    },

    atualizarPrevia(estado) {
        obterPorId('valor-prioridade').value = `${obterPorId('prioridade').value}/5`;
        obterPorId('container-salvar-cliente').hidden = Boolean(obterPorId('cliente-cadastrado').value);

        const dados = this.lerFormulario();
        const precoEmCentavos = elemento => Math.round(Number(elemento?.dataset.preco || 0) * 100);
        const precoServico = precoEmCentavos(obterPorId('servico').selectedOptions[0]);
        const precoCategoria = precoEmCentavos(document.querySelector('#form-reserva input[name="profissional"]:checked'));
        const precoAdicionais = [...document.querySelectorAll('#form-reserva input[name="adicional"]:checked')]
            .reduce((total, input) => total + precoEmCentavos(input), 0);
        const valor = calcularSubtotal(precoServico, precoCategoria, precoAdicionais, dados.quantidade);
        const duracao = CalculadoraDominio.calcularDuracaoMinutos(dados, estado.servicos, estado.adicionais);

        obterPorId('valor-tempo-real').textContent = formatarMoeda(valor);

        const aviso = obterPorId('fim-previsto');
        aviso.classList.remove('ajuda-alerta');

        if (dados.horario && duracao > 0) {
            const inicio = horaParaMinutos(dados.horario);
            const fim = inicio + duracao;
            let texto = `Duração estimada: ${duracao} min · término previsto às ${minutosParaHora(fim)}.`;
            if (inicio < CONFIGURACAO.expediente.aberturaMinutos || fim > CONFIGURACAO.expediente.fechamentoMinutos) {
                texto += ` Atenção: fora do expediente (${CONFIGURACAO.expediente.aberturaHora} às ${CONFIGURACAO.expediente.fechamentoHora}).`;
                aviso.classList.add('ajuda-alerta');
            }
            aviso.textContent = texto;
        } else if (duracao > 0) {
            aviso.textContent = `Duração estimada: ${duracao} min.`;
        } else {
            aviso.textContent = '';
        }
    }
};
