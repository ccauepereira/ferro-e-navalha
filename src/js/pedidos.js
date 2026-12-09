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
