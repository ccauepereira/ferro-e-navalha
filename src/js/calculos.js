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
