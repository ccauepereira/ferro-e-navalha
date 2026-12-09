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
