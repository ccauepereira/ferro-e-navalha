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
