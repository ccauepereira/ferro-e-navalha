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
