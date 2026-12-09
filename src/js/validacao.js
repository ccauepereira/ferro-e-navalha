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
