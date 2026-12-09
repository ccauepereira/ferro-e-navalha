// Funcionalidade criativa: subtotal em tempo real, reutilizando o cálculo do registro de pedidos.
(function () {
    'use strict';

    /* utilitarios.js */
    function formatarMoeda(valor) {
        const formatador = new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        });

        return formatador.format(valor);
    }

    // Cria um elemento textual reutilizado nas mensagens e nos cartões.
    function criarElemento(tipoElemento, texto, classe = '') {
        const elemento = document.createElement(tipoElemento);

        // textContent exibe o texto literalmente, sem interpretar nomes ou observações como HTML.
        elemento.textContent = texto;

        if (classe) {
            elemento.classList.add(classe);
        }

        return elemento;
    }

    /* calculos.js */
    // Calcula o pedido sem acessar o DOM nem alterar os valores recebidos.
    function calcularSubtotal(precoLanche, precoTamanho, somaAdicionais, quantidade) {
        const valores = [precoLanche, precoTamanho, somaAdicionais, quantidade];

        // Campos incompletos não devem produzir NaN ou Infinity na interface.
        for (const valor of valores) {
            if (!Number.isFinite(valor)) {
                return 0;
            }
        }

        if (precoLanche <= 0 || precoTamanho < 0 || somaAdicionais < 0) {
            return 0;
        }

        if (!Number.isInteger(quantidade) || quantidade < 1 || quantidade > 10) {
            return 0;
        }

        const precoUnitario = precoLanche + precoTamanho + somaAdicionais;
        const subtotal = precoUnitario * quantidade;
        const subtotalArredondado = Math.round(subtotal * 100) / 100;

        // Mesmo números finitos podem ultrapassar o limite durante a multiplicação.
        if (!Number.isFinite(subtotalArredondado)) {
            return 0;
        }

        return subtotalArredondado;
    }

    /* formulario.js */
    // Retorna o próprio input marcado, ou null quando o grupo está sem seleção.
    function obterRadioMarcado(nomeDoGrupo) {
        const opcoes = document.querySelectorAll('input[name="' + nomeDoGrupo + '"]');

        for (const opcao of opcoes) {
            if (opcao.checked) {
                return opcao;
            }
        }

        return null;
    }

    function obterAdicionais() {
        // :checked seleciona somente os checkboxes marcados.
        const marcados = document.querySelectorAll('input[name="adicional"]:checked');
        const nomes = [];
        let soma = 0;

        for (const adicional of marcados) {
            nomes.push(adicional.value);

            // dataset.preco lê data-preco como texto; Number permite somar os preços.
            soma += Number(adicional.dataset.preco);
        }

        return { nomes, soma };
    }

    // Reúne os valores atuais dos campos em um objeto usado na validação e no cálculo.
    function lerFormulario() {
        const campoLanche = document.getElementById('lanche');
        // selectedIndex indica a posição da option escolhida dentro do select.
        const opcaoLanche = campoLanche.options[campoLanche.selectedIndex];
        const opcaoTamanho = obterRadioMarcado('tamanho');
        const opcaoEntrega = obterRadioMarcado('entrega');

        let precoLanche = 0;
        let tamanho = '';
        let precoTamanho = 0;
        let entrega = '';

        if (opcaoLanche.dataset.preco) {
            precoLanche = Number(opcaoLanche.dataset.preco);
        }

        if (opcaoTamanho !== null) {
            tamanho = opcaoTamanho.value;
            precoTamanho = Number(opcaoTamanho.dataset.preco);
        }

        if (opcaoEntrega !== null) {
            entrega = opcaoEntrega.value;
        }

        // getElementById localiza o campo; value contém seu valor atual.
        // trim remove espaços nas pontas sem modificar o texto no meio do nome.
        return {
            nome: document.getElementById('nome').value.trim(),
            telefone: document.getElementById('telefone').value.trim(),
            lanche: campoLanche.value,
            precoLanche,
            tamanho,
            precoTamanho,
            quantidade: Number(document.getElementById('quantidade').value),
            adicionais: obterAdicionais(),
            pimenta: document.getElementById('pimenta').value,
            entrega,
            horario: document.getElementById('horario').value,
            observacoes: document.getElementById('observacoes').value.trim()
        };
    }

    function atualizarPimenta() {
        const campoPimenta = document.getElementById('pimenta');
        const indicadorPimenta = document.getElementById('valor-pimenta');
        indicadorPimenta.textContent = campoPimenta.value;
    }

    function limparFormulario() {
        const formulario = document.getElementById('formulario-pedido');

        // reset restaura os valores definidos no HTML, sem alterar os pedidos registrados.
        formulario.reset();
        limparErros();
        atualizarPimenta();
        atualizarSubtotalEmTempoReal();

        // focus prepara o campo para o próximo cliente.
        document.getElementById('nome').focus();
    }

    /* validacao.js */
    // Retorna uma lista de problemas; uma lista vazia significa que o pedido é válido.
    function validarPedido(pedido) {
        const problemas = [];

        if (!pedido.nome.trim()) {
            problemas.push({ campo: 'nome', mensagem: 'Informe o nome do cliente.' });
        }

        if (!pedido.lanche) {
            problemas.push({ campo: 'lanche', mensagem: 'Selecione um lanche.' });
        }

        if (!pedido.tamanho) {
            problemas.push({ campo: 'tamanho', mensagem: 'Selecione o tamanho do burger.' });
        }

        if (!Number.isInteger(pedido.quantidade) || pedido.quantidade < 1 || pedido.quantidade > 10) {
            problemas.push({
                campo: 'quantidade',
                mensagem: 'Informe uma quantidade inteira de 1 a 10.'
            });
        }

        if (!pedido.entrega) {
            problemas.push({ campo: 'entrega', mensagem: 'Selecione a modalidade de entrega.' });
        }

        if (!pedido.horario) {
            problemas.push({ campo: 'horario', mensagem: 'Informe o horário de entrega ou retirada.' });
        }

        return problemas;
    }

    function limparErros() {
        const mensagens = document.getElementById('mensagens');
        const camposInvalidos = document.querySelectorAll('.erro');

        // Remove as mensagens anteriores e seus vínculos com os campos.
        mensagens.replaceChildren();
        mensagens.hidden = true;

        for (const campo of camposInvalidos) {
            campo.classList.remove('erro');
            campo.removeAttribute('aria-invalid');
            campo.removeAttribute('aria-describedby');
        }
    }

    // Um problema pode pertencer a um campo individual ou a todo um grupo de radios.
    function obterCamposDoProblema(nomeDoCampo) {
        if (nomeDoCampo === 'tamanho' || nomeDoCampo === 'entrega') {
            return document.querySelectorAll('input[name="' + nomeDoCampo + '"]');
        }

        return [document.getElementById(nomeDoCampo)];
    }

    function exibirErros(problemas) {
        const mensagens = document.getElementById('mensagens');
        mensagens.hidden = false;

        for (const problema of problemas) {
            const mensagem = criarElemento('p', problema.mensagem);
            mensagem.id = 'erro-' + problema.campo;
            mensagens.appendChild(mensagem);

            const camposDoProblema = obterCamposDoProblema(problema.campo);

            for (const campo of camposDoProblema) {
                // classList destaca o controle; ARIA associa a mensagem para leitores de tela.
                campo.classList.add('erro');
                campo.setAttribute('aria-invalid', 'true');
                campo.setAttribute('aria-describedby', mensagem.id);
            }
        }

        const primeirosCamposInvalidos = obterCamposDoProblema(problemas[0].campo);
        primeirosCamposInvalidos[0].focus();
    }

    /* pedidos.js */
    function criarCartaoPedido(pedido, subtotal) {
        // createElement cria o article; os filhos são inseridos na ordem exigida no trabalho.
        const cartao = document.createElement('article');
        cartao.classList.add('card-pedido');

        // data-subtotal guarda o valor sem formatação para recalcular o total pelo DOM.
        cartao.dataset.subtotal = subtotal;

        const titulo = pedido.nome + ' — ' + pedido.lanche + ' (' + pedido.tamanho + ')';
        const detalhes = 'Qtd: ' + pedido.quantidade + ' | ' + pedido.entrega + ' às ' + pedido.horario;

        cartao.appendChild(criarElemento('h3', titulo));
        cartao.appendChild(criarElemento('p', detalhes));
        cartao.appendChild(criarElemento('p', 'Pimenta: ' + pedido.pimenta + '/5'));

        if (pedido.adicionais.nomes.length > 0) {
            const listaAdicionais = document.createElement('ul');

            for (const nomeAdicional of pedido.adicionais.nomes) {
                listaAdicionais.appendChild(criarElemento('li', nomeAdicional));
            }

            cartao.appendChild(listaAdicionais);
        }

        if (pedido.observacoes) {
            cartao.appendChild(criarElemento('p', 'Obs.: ' + pedido.observacoes));
        }

        cartao.appendChild(criarElemento('p', 'Subtotal: ' + formatarMoeda(subtotal), 'subtotal'));

        const botaoRemover = criarElemento('button', 'Remover', 'btn-remover');
        botaoRemover.type = 'button';
        botaoRemover.setAttribute('aria-label', 'Remover pedido de ' + pedido.nome);
        botaoRemover.addEventListener('click', function () {
            removerPedido(cartao);
        });

        cartao.appendChild(botaoRemover);
        return cartao;
    }

    function removerPedido(cartao) {
        const proximoCartao = cartao.nextElementSibling;
        const cartaoAnterior = cartao.previousElementSibling;
        let botaoParaFocar = null;

        // Procura o próximo botão, depois o anterior, para não perder o foco ao remover.
        if (proximoCartao !== null) {
            botaoParaFocar = proximoCartao.querySelector('.btn-remover');
        }

        if (botaoParaFocar === null && cartaoAnterior !== null) {
            botaoParaFocar = cartaoAnterior.querySelector('.btn-remover');
        }

        if (botaoParaFocar === null) {
            botaoParaFocar = document.getElementById('nome');
        }

        // remove retira somente este article; o resumo consulta novamente os cartões restantes.
        cartao.remove();
        atualizarResumo();
        botaoParaFocar.focus();
    }

    function adicionarPedido(pedido, subtotal) {
        const listaPedidos = document.getElementById('lista-pedidos');
        const cartao = criarCartaoPedido(pedido, subtotal);

        // appendChild insere o novo cartão no final da lista.
        listaPedidos.appendChild(cartao);
        atualizarResumo();
    }

    /* resumo.js */
    function atualizarResumo() {
        // querySelectorAll encontra os cartões atuais: o DOM é a fonte de verdade dos pedidos.
        const cartoes = document.querySelectorAll('.card-pedido');
        const contador = document.getElementById('contador');
        let total = 0;

        for (const cartao of cartoes) {
            total += Number(cartao.dataset.subtotal);
        }

        if (cartoes.length === 0) {
            contador.textContent = 'Nenhum pedido registrado';
        } else if (cartoes.length === 1) {
            contador.textContent = '1 pedido registrado';
        } else {
            contador.textContent = cartoes.length + ' pedidos registrados';
        }

        document.getElementById('total-geral').textContent = 'Total geral: ' + formatarMoeda(total);
        document.getElementById('estado-vazio').hidden = cartoes.length > 0;
    }

    function atualizarSubtotalEmTempoReal() {
        const pedido = lerFormulario();

        // Reutiliza o mesmo cálculo do registro, sem exigir que todos os campos estejam preenchidos.
        const subtotal = calcularSubtotal(
            pedido.precoLanche,
            pedido.precoTamanho,
            pedido.adicionais.soma,
            pedido.quantidade
        );

        document.getElementById('subtotal-tempo-real').textContent = formatarMoeda(subtotal);
    }

    /* principal.js */
    function registrarPedido(evento) {
        // preventDefault impede que o envio do formulário recarregue a página.
        evento.preventDefault();
        limparErros();

        const pedido = lerFormulario();
        const problemas = validarPedido(pedido);

        if (problemas.length > 0) {
            exibirErros(problemas);
            return;
        }

        const subtotal = calcularSubtotal(
            pedido.precoLanche,
            pedido.precoTamanho,
            pedido.adicionais.soma,
            pedido.quantidade
        );

        adicionarPedido(pedido, subtotal);
        limparFormulario();
    }

    const formulario = document.getElementById('formulario-pedido');
    const botaoLimpar = document.getElementById('btn-limpar');

    // addEventListener associa cada interação à função que deve responder a ela.
    formulario.addEventListener('submit', registrarPedido);

    // input acompanha a edição, inclusive o movimento contínuo do controle de pimenta.
    formulario.addEventListener('input', function () {
        atualizarPimenta();
        atualizarSubtotalEmTempoReal();
    });

    // change também cobre a confirmação de seleções nos controles nativos.
    formulario.addEventListener('change', atualizarSubtotalEmTempoReal);
    botaoLimpar.addEventListener('click', limparFormulario);

    // Sincroniza os indicadores com os valores iniciais definidos no HTML.
    atualizarPimenta();
    atualizarResumo();
    atualizarSubtotalEmTempoReal();
})();
