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
