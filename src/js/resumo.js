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
