// Ferro & Navalha — script compilado a partir de src/js/
(function () {
    'use strict';

    /* utilitarios.js */
    // Funções utilitárias de formatação e leitura/criação segura de elementos no DOM.

    function formatarMoeda(valor) {
        return valor.toLocaleString('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        });
    }

    function criarElemento(tag, texto, classes = []) {
        const elemento = document.createElement(tag);

        if (texto !== undefined && texto !== null && texto !== '') {
            elemento.textContent = texto;
        }

        if (typeof classes === 'string' && classes !== '') {
            elemento.classList.add(classes);
        } else if (Array.isArray(classes)) {
            for (const classe of classes) {
                if (classe) {
                    elemento.classList.add(classe);
                }
            }
        }

        return elemento;
    }

    function obterRadioMarcado(nomeGrupo) {
        const opcoes = document.querySelectorAll('input[name="' + nomeGrupo + '"]');

        for (const opcao of opcoes) {
            if (opcao.checked) {
                return opcao;
            }
        }

        return null;
    }

    function obterAdicionaisMarcados() {
        const marcados = document.querySelectorAll('input[name="adicional"]:checked');
        const nomes = [];
        let soma = 0;

        marcados.forEach(function (item) {
            nomes.push(item.value);
            soma += Number(item.dataset.preco) || 0;
        });

        return {
            nomes: nomes,
            soma: soma
        };
    }

    /* calculos.js */
    // Cálculo puro do valor da reserva usando os atributos data-preco (RF04).

    function calcularSubtotal(precoServico, precoProfissional, somaAdicionais, quantidade) {
        const valores = [precoServico, precoProfissional, somaAdicionais, quantidade];

        for (const valor of valores) {
            if (!Number.isFinite(valor)) {
                return 0;
            }
        }

        if (precoServico < 0 || precoProfissional < 0 || somaAdicionais < 0) {
            return 0;
        }

        if (!Number.isInteger(quantidade) || quantidade < 1 || quantidade > 5) {
            return 0;
        }

        const subtotal = (precoServico + precoProfissional + somaAdicionais) * quantidade;
        return Math.round(subtotal * 100) / 100;
    }

    /* validacao.js */
    // Validação dos campos obrigatórios e exibição de mensagens via DOM (RF03).

    function limparErros() {
        const mensagens = document.getElementById('mensagens');
        mensagens.textContent = '';

        const camposComErro = document.querySelectorAll('.erro');
        camposComErro.forEach(function (campo) {
            campo.classList.remove('erro');
        });
    }

    function marcarErroGrupo(nomeGrupo) {
        const opcoes = document.querySelectorAll('input[name="' + nomeGrupo + '"]');
        opcoes.forEach(function (opcao) {
            opcao.classList.add('erro');
        });
    }

    function validarReserva(dados) {
        const problemas = [];

        if (dados.nome === '') {
            problemas.push({
                mensagem: 'Informe o nome do cliente.',
                campo: document.getElementById('nome')
            });
        }

        if (dados.servicoValor === '') {
            problemas.push({
                mensagem: 'Selecione o serviço principal.',
                campo: document.getElementById('servico')
            });
        }

        if (dados.profissional === null) {
            problemas.push({
                mensagem: 'Escolha a categoria do profissional.',
                grupo: 'profissional'
            });
        }

        if (
            !Number.isInteger(dados.quantidade) ||
            dados.quantidade < 1 ||
            dados.quantidade > 5
        ) {
            problemas.push({
                mensagem: 'A quantidade de vagas deve estar entre 1 e 5.',
                campo: document.getElementById('quantidade')
            });
        }

        if (dados.modalidade === null) {
            problemas.push({
                mensagem: 'Selecione o local do atendimento.',
                grupo: 'modalidade'
            });
        }

        if (dados.horario === '') {
            problemas.push({
                mensagem: 'Informe o horário desejado.',
                campo: document.getElementById('horario')
            });
        }

        return problemas;
    }

    function exibirErros(problemas) {
        const mensagens = document.getElementById('mensagens');

        for (const problema of problemas) {
            const paragrafo = criarElemento('p', problema.mensagem, 'erro-mensagem');
            mensagens.appendChild(paragrafo);

            if (problema.campo) {
                problema.campo.classList.add('erro');
            }

            if (problema.grupo) {
                marcarErroGrupo(problema.grupo);
            }
        }
    }

    /* formulario.js */
    // Leitura, preenchimento, limpeza e atualização ao vivo do formulário (RF01, RF02, RF08).

    function lerFormulario() {
        const campoNome = document.getElementById('nome');
        const campoTelefone = document.getElementById('telefone');
        const campoServico = document.getElementById('servico');
        const campoQuantidade = document.getElementById('quantidade');
        const campoPrioridade = document.getElementById('prioridade');
        const campoHorario = document.getElementById('horario');
        const campoObservacoes = document.getElementById('observacoes');

        const radioProfissional = obterRadioMarcado('profissional');
        const radioModalidade = obterRadioMarcado('modalidade');
        const adicionais = obterAdicionaisMarcados();

        const opcaoServico = campoServico.options[campoServico.selectedIndex];
        const precoServico = opcaoServico && opcaoServico.dataset.preco
            ? Number(opcaoServico.dataset.preco)
            : 0;
        const precoProfissional = radioProfissional
            ? Number(radioProfissional.dataset.preco) || 0
            : 0;

        const quantidadeBruta = Number(campoQuantidade.value);

        return {
            nome: campoNome.value.trim(),
            telefone: campoTelefone.value.trim(),
            servicoValor: campoServico.value,
            servicoNome: opcaoServico ? opcaoServico.value : '',
            precoServico: precoServico,
            profissional: radioProfissional ? radioProfissional.value : null,
            precoProfissional: precoProfissional,
            quantidade: quantidadeBruta,
            adicionais: adicionais,
            prioridade: Number(campoPrioridade.value),
            modalidade: radioModalidade ? radioModalidade.value : null,
            horario: campoHorario.value,
            observacoes: campoObservacoes.value.trim()
        };
    }

    function atualizarPrioridade() {
        const campoPrioridade = document.getElementById('prioridade');
        const valorPrioridade = document.getElementById('valor-prioridade');
        valorPrioridade.textContent = campoPrioridade.value;
    }

    function atualizarPreviaTempoReal() {
        const dados = lerFormulario();
        const valorTempoReal = document.getElementById('valor-tempo-real');
        const quantidadeValida = Number.isInteger(dados.quantidade) &&
            dados.quantidade >= 1 &&
            dados.quantidade <= 5
            ? dados.quantidade
            : 1;

        const estimativa = calcularSubtotal(
            dados.precoServico,
            dados.precoProfissional,
            dados.adicionais.soma,
            quantidadeValida
        );

        valorTempoReal.textContent = formatarMoeda(estimativa);
    }

    function marcarOpcaoPorValor(nomeGrupo, valor) {
        const opcoes = document.querySelectorAll('input[name="' + nomeGrupo + '"]');
        opcoes.forEach(function (opcao) {
            opcao.checked = opcao.value === valor;
        });
    }

    function preencherFormularioParaEdicao(dados) {
        document.getElementById('nome').value = dados.nome;
        document.getElementById('telefone').value = dados.telefone;
        document.getElementById('servico').value = dados.servicoValor;
        document.getElementById('quantidade').value = dados.quantidade;
        document.getElementById('prioridade').value = dados.prioridade;
        document.getElementById('horario').value = dados.horario;
        document.getElementById('observacoes').value = dados.observacoes;

        marcarOpcaoPorValor('profissional', dados.profissional);
        marcarOpcaoPorValor('modalidade', dados.modalidade);

        const checkboxes = document.querySelectorAll('input[name="adicional"]');
        checkboxes.forEach(function (checkbox) {
            checkbox.checked = dados.adicionais.nomes.includes(checkbox.value);
        });

        atualizarPrioridade();
        atualizarPreviaTempoReal();
        limparErros();

        document.getElementById('btn-adicionar').textContent = 'Salvar Alterações';
        document.getElementById('btn-cancelar-edicao').classList.remove('oculto');
        document.getElementById('nome').focus();
    }

    function limparFormulario() {
        document.getElementById('nome').value = '';
        document.getElementById('telefone').value = '';
        document.getElementById('servico').value = '';
        document.getElementById('quantidade').value = 1;
        document.getElementById('prioridade').value = 0;
        document.getElementById('horario').value = '';
        document.getElementById('observacoes').value = '';

        const opcoes = document.querySelectorAll('input[type="radio"], input[name="adicional"]');
        opcoes.forEach(function (campo) {
            campo.checked = false;
        });

        document.getElementById('btn-adicionar').textContent = 'Confirmar Agendamento';
        document.getElementById('btn-cancelar-edicao').classList.add('oculto');

        atualizarPrioridade();
        atualizarPreviaTempoReal();
        limparErros();
    }

    /* resumo.js */
    // Atualização de resumo, KPIs, busca, filtro por local e ordenação no DOM (RF07).

    function atualizarMensagemListaVazia(totalCartoes, totalVisiveis) {
        const lista = document.getElementById('lista-reservas');
        const mensagemExistente = lista.querySelector('.lista-vazia');

        if (totalCartoes === 0) {
            const textoVazio = 'Nenhum agendamento registrado por enquanto. Use o formulário ao lado para adicionar o primeiro.';
            if (mensagemExistente) {
                mensagemExistente.textContent = textoVazio;
            } else {
                lista.appendChild(criarElemento('p', textoVazio, 'lista-vazia'));
            }
            return;
        }

        if (totalVisiveis === 0) {
            const textoFiltro = 'Nenhum agendamento encontrado para a busca ou filtro atual.';
            if (mensagemExistente) {
                mensagemExistente.textContent = textoFiltro;
            } else {
                lista.appendChild(criarElemento('p', textoFiltro, 'lista-vazia'));
            }
            return;
        }

        if (mensagemExistente) {
            mensagemExistente.remove();
        }
    }

    function atualizarResumo() {
        const cartoes = document.querySelectorAll('#lista-reservas .card-reserva');
        let totalGeral = 0;
        let totalConcluidos = 0;

        cartoes.forEach(function (cartao) {
            totalGeral += Number(cartao.dataset.subtotal) || 0;
            if (cartao.classList.contains('concluido')) {
                totalConcluidos += 1;
            }
        });

        const quantidade = cartoes.length;
        const ticketMedio = quantidade > 0 ? totalGeral / quantidade : 0;

        const contador = document.getElementById('contador');
        contador.textContent = quantidade === 0
            ? 'Nenhum agendamento registrado'
            : quantidade + ' agendamento(s) registrado(s)';

        document.getElementById('resumo-qtd').textContent = String(quantidade);
        document.getElementById('resumo-concluidos').textContent = String(totalConcluidos);
        document.getElementById('ticket-medio').textContent = formatarMoeda(ticketMedio);
        document.getElementById('total-geral').textContent = formatarMoeda(totalGeral);
    }

    function compararCartoes(cartaoA, cartaoB, criterio) {
        if (criterio === 'horario') {
            return cartaoA.dataset.horario.localeCompare(cartaoB.dataset.horario);
        }

        if (criterio === 'valor-desc') {
            return Number(cartaoB.dataset.subtotal) - Number(cartaoA.dataset.subtotal);
        }

        if (criterio === 'nome') {
            return cartaoA.dataset.nome.localeCompare(cartaoB.dataset.nome, 'pt-BR');
        }

        return Number(cartaoA.dataset.ordem) - Number(cartaoB.dataset.ordem);
    }

    function aplicarFiltrosEOrdenacao() {
        const lista = document.getElementById('lista-reservas');
        const termoBusca = document.getElementById('busca-cliente').value.trim().toLowerCase();
        const filtroModalidade = document.getElementById('filtro-modalidade').value;
        const criterioOrdenacao = document.getElementById('ordenar-lista').value;

        const cartoes = Array.from(lista.querySelectorAll('.card-reserva'));

        cartoes.sort(function (a, b) {
            return compararCartoes(a, b, criterioOrdenacao);
        });

        let visiveis = 0;

        cartoes.forEach(function (cartao) {
            lista.appendChild(cartao);

            const correspondeNome = cartao.dataset.nome.toLowerCase().includes(termoBusca);
            const correspondeLocal = filtroModalidade === 'todos' ||
                cartao.dataset.modalidade === filtroModalidade;

            if (correspondeNome && correspondeLocal) {
                cartao.classList.remove('oculto');
                visiveis += 1;
            } else {
                cartao.classList.add('oculto');
            }
        });

        atualizarMensagemListaVazia(cartoes.length, visiveis);
        atualizarResumo();
    }

    /* pedidos.js */
    // Criação elemento por elemento dos cartões (RF05), ações de concluir/editar e modal de remoção (RF06).

    function obterRotuloPrioridade(nivel) {
        if (nivel >= 4) {
            return 'Urgente (' + nivel + '/5)';
        }

        if (nivel >= 2) {
            return 'Padrão (' + nivel + '/5)';
        }

        return 'Flexível (' + nivel + '/5)';
    }

    function preencherConteudoCartao(cartao, dados, subtotal) {
        cartao.textContent = '';

        cartao.dataset.subtotal = subtotal.toFixed(2);
        cartao.dataset.nome = dados.nome;
        cartao.dataset.modalidade = dados.modalidade;
        cartao.dataset.horario = dados.horario;
        cartao.dataset.dados = JSON.stringify(dados);

        // Topo com título e badges (modalidade, prioridade e status)
        const topo = criarElemento('div', '', 'card-topo');
        const titulo = criarElemento(
            'h3',
            dados.nome + ' — ' + dados.servicoNome,
            'card-titulo'
        );

        const badges = criarElemento('div', '', 'card-badges');
        badges.appendChild(criarElemento('span', dados.modalidade, 'badge'));

        const classesPrioridade = dados.prioridade >= 4
            ? ['badge', 'badge-alerta']
            : ['badge'];
        badges.appendChild(
            criarElemento('span', obterRotuloPrioridade(dados.prioridade), classesPrioridade)
        );

        if (cartao.classList.contains('concluido')) {
            badges.appendChild(criarElemento('span', 'Atendido', ['badge', 'badge-sucesso']));
        }

        topo.appendChild(titulo);
        topo.appendChild(badges);
        cartao.appendChild(topo);

        // Detalhes principais
        const resumoLinha = dados.profissional +
            ' | Vagas: ' + dados.quantidade +
            ' | Horário: ' + dados.horario;
        cartao.appendChild(criarElemento('p', resumoLinha, 'card-detalhes'));

        if (dados.telefone !== '') {
            cartao.appendChild(criarElemento('p', 'Telefone: ' + dados.telefone, 'card-detalhes'));
        }

        // Extras só aparecem quando selecionados (RF05)
        if (dados.adicionais.nomes.length > 0) {
            const listaExtras = criarElemento('ul', '', 'card-lista-extras');
            dados.adicionais.nomes.forEach(function (nomeExtra) {
                listaExtras.appendChild(criarElemento('li', nomeExtra));
            });
            cartao.appendChild(listaExtras);
        }

        // Observações só aparecem quando preenchidas (RF05)
        if (dados.observacoes !== '') {
            cartao.appendChild(
                criarElemento('p', 'Obs.: ' + dados.observacoes, 'card-obs')
            );
        }

        // Rodapé com subtotal e ações
        const rodape = criarElemento('div', '', 'card-rodape');
        rodape.appendChild(
            criarElemento('p', 'Subtotal: ' + formatarMoeda(subtotal), 'subtotal')
        );

        const acoes = criarElemento('div', '', 'card-acoes');

        const textoConcluir = cartao.classList.contains('concluido')
            ? 'Reabrir'
            : 'Concluir';
        const botaoConcluir = criarElemento('button', textoConcluir, ['btn-acao', 'btn-concluir']);
        botaoConcluir.type = 'button';
        botaoConcluir.addEventListener('click', function () {
            alternarConclusaoCartao(cartao);
        });

        const botaoEditar = criarElemento('button', 'Editar', ['btn-acao', 'btn-editar']);
        botaoEditar.type = 'button';
        botaoEditar.addEventListener('click', function () {
            iniciarEdicaoCartao(cartao);
        });

        const botaoRemover = criarElemento('button', 'Remover', ['btn-acao', 'btn-remover']);
        botaoRemover.type = 'button';
        botaoRemover.addEventListener('click', function () {
            abrirModalRemocao(cartao);
        });

        acoes.appendChild(botaoConcluir);
        acoes.appendChild(botaoEditar);
        acoes.appendChild(botaoRemover);
        rodape.appendChild(acoes);
        cartao.appendChild(rodape);
    }

    function criarCartaoReserva(dados, subtotal, ordem) {
        const cartao = document.createElement('article');
        cartao.classList.add('card-reserva');
        cartao.dataset.ordem = String(ordem);

        preencherConteudoCartao(cartao, dados, subtotal);
        return cartao;
    }

    function alternarConclusaoCartao(cartao) {
        cartao.classList.toggle('concluido');
        const dados = JSON.parse(cartao.dataset.dados);
        const subtotal = Number(cartao.dataset.subtotal);

        preencherConteudoCartao(cartao, dados, subtotal);
        atualizarResumo();
    }

    /* principal.js */
    // Orquestração principal: tema claro/escuro, cadastro, edição, modal de confirmação e eventos.

    let cartaoEmEdicao = null;
    let cartaoParaRemover = null;
    let contadorOrdem = 1;

    function aplicarTema(tema) {
        const botaoTema = document.getElementById('btn-tema');
        const textoTema = document.getElementById('texto-tema');
        const temaClaroAtivo = tema === 'claro';

        document.body.classList.toggle('tema-claro', temaClaroAtivo);
        botaoTema.setAttribute('aria-pressed', String(temaClaroAtivo));
        textoTema.textContent = temaClaroAtivo ? 'Tema Escuro' : 'Tema Claro';
    }

    function inicializarTema() {
        const temaSalvo = localStorage.getItem('ferroNavalhaTema') || 'escuro';
        aplicarTema(temaSalvo);
    }

    function alternarTema() {
        const proximoTema = document.body.classList.contains('tema-claro')
            ? 'escuro'
            : 'claro';
        aplicarTema(proximoTema);
        localStorage.setItem('ferroNavalhaTema', proximoTema);
    }

    function iniciarEdicaoCartao(cartao) {
        cartaoEmEdicao = cartao;
        const dados = JSON.parse(cartao.dataset.dados);
        preencherFormularioParaEdicao(dados);
    }

    function cancelarEdicao() {
        cartaoEmEdicao = null;
        limparFormulario();
        document.getElementById('nome').focus();
    }

    function abrirModalRemocao(cartao) {
        cartaoParaRemover = cartao;
        const dados = JSON.parse(cartao.dataset.dados);
        const descricao = document.getElementById('modal-descricao');

        descricao.textContent = 'Deseja remover o agendamento de ' + dados.nome +
            ' (' + dados.servicoNome + ' às ' + dados.horario + ')? Esta ação não poderá ser desfeita.';

        document.getElementById('modal-confirmacao').classList.remove('oculto');
        document.getElementById('btn-cancelar-remocao').focus();
    }

    function fecharModalRemocao() {
        cartaoParaRemover = null;
        document.getElementById('modal-confirmacao').classList.add('oculto');
    }

    function confirmarRemocao() {
        if (cartaoParaRemover) {
            if (cartaoEmEdicao === cartaoParaRemover) {
                cartaoEmEdicao = null;
                limparFormulario();
            }
            cartaoParaRemover.remove();
        }

        fecharModalRemocao();
        aplicarFiltrosEOrdenacao();
    }

    function registrarOuAtualizarReserva(evento) {
        evento.preventDefault();
        limparErros();

        const dados = lerFormulario();
        const problemas = validarReserva(dados);

        if (problemas.length > 0) {
            exibirErros(problemas);
            return;
        }

        const subtotal = calcularSubtotal(
            dados.precoServico,
            dados.precoProfissional,
            dados.adicionais.soma,
            dados.quantidade
        );

        if (cartaoEmEdicao) {
            preencherConteudoCartao(cartaoEmEdicao, dados, subtotal);
            cartaoEmEdicao = null;
        } else {
            const lista = document.getElementById('lista-reservas');
            const novoCartao = criarCartaoReserva(dados, subtotal, contadorOrdem);
            contadorOrdem += 1;
            lista.appendChild(novoCartao);
        }

        limparFormulario();
        aplicarFiltrosEOrdenacao();
        document.getElementById('nome').focus();
    }

    // Eventos do formulário e controles
    const formulario = document.getElementById('form-reserva');
    formulario.addEventListener('submit', registrarOuAtualizarReserva);
    formulario.addEventListener('input', function () {
        atualizarPrioridade();
        atualizarPreviaTempoReal();
    });
    formulario.addEventListener('change', atualizarPreviaTempoReal);

    document.getElementById('btn-limpar').addEventListener('click', function () {
        cartaoEmEdicao = null;
        limparFormulario();
        document.getElementById('nome').focus();
    });

    document.getElementById('btn-cancelar-edicao').addEventListener('click', cancelarEdicao);
    document.getElementById('btn-tema').addEventListener('click', alternarTema);

    // Eventos de busca, filtro e ordenação
    document.getElementById('busca-cliente').addEventListener('input', aplicarFiltrosEOrdenacao);
    document.getElementById('filtro-modalidade').addEventListener('change', aplicarFiltrosEOrdenacao);
    document.getElementById('ordenar-lista').addEventListener('change', aplicarFiltrosEOrdenacao);

    // Eventos da modal de confirmação
    const modalConfirmacao = document.getElementById('modal-confirmacao');
    document.getElementById('btn-cancelar-remocao').addEventListener('click', fecharModalRemocao);
    document.getElementById('btn-confirmar-remocao').addEventListener('click', confirmarRemocao);

    modalConfirmacao.addEventListener('click', function (evento) {
        if (evento.target === modalConfirmacao) {
            fecharModalRemocao();
        }
    });

    document.addEventListener('keydown', function (evento) {
        if (evento.key === 'Escape' && !modalConfirmacao.classList.contains('oculto')) {
            fecharModalRemocao();
        }
    });

    // Inicialização da página
    inicializarTema();
    atualizarPrioridade();
    atualizarPreviaTempoReal();
    aplicarFiltrosEOrdenacao();
})();
