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
