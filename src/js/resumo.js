// Atualização de resumo, KPIs, busca, filtro por local e ordenação no DOM (RF07).

function atualizarMensagemListaVazia(totalCartoes, totalVisiveis) {
    const lista = document.getElementById('lista-reservas');
    const mensagemExistente = lista.querySelector('.lista-vazia');

    if (totalCartoes === 0) {
        const textoVazio = 'Nenhum agendamento registrado por enquanto. Use o formulário ao lado para adicionar o primeiro.';
        if (mensagemExistente) {
            mensagemExistente.textContent = textoVazio;
        } else {
            lista.appendChild(criarElemento('p', textoVazio, 'lista-vazia'));
        }
        return;
    }

    if (totalVisiveis === 0) {
        const textoFiltro = 'Nenhum agendamento encontrado para a busca ou filtro atual.';
        if (mensagemExistente) {
            mensagemExistente.textContent = textoFiltro;
        } else {
            lista.appendChild(criarElemento('p', textoFiltro, 'lista-vazia'));
        }
        return;
    }

    if (mensagemExistente) {
        mensagemExistente.remove();
    }
}

function atualizarResumo() {
    const cartoes = document.querySelectorAll('#lista-reservas .card-reserva');
    let totalGeral = 0;
    let totalConcluidos = 0;

    cartoes.forEach(function (cartao) {
        totalGeral += Number(cartao.dataset.subtotal) || 0;
        if (cartao.classList.contains('concluido')) {
            totalConcluidos += 1;
        }
    });

    const quantidade = cartoes.length;
    const ticketMedio = quantidade > 0 ? totalGeral / quantidade : 0;

    const contador = document.getElementById('contador');
    contador.textContent = quantidade === 0
        ? 'Nenhum agendamento registrado'
        : quantidade + ' agendamento(s) registrado(s)';

    document.getElementById('resumo-qtd').textContent = String(quantidade);
    document.getElementById('resumo-concluidos').textContent = String(totalConcluidos);
    document.getElementById('ticket-medio').textContent = formatarMoeda(ticketMedio);
    document.getElementById('total-geral').textContent = formatarMoeda(totalGeral);
}

function compararCartoes(cartaoA, cartaoB, criterio) {
    if (criterio === 'horario') {
        return cartaoA.dataset.horario.localeCompare(cartaoB.dataset.horario);
    }

    if (criterio === 'valor-desc') {
        return Number(cartaoB.dataset.subtotal) - Number(cartaoA.dataset.subtotal);
    }

    if (criterio === 'nome') {
        return cartaoA.dataset.nome.localeCompare(cartaoB.dataset.nome, 'pt-BR');
    }

    return Number(cartaoA.dataset.ordem) - Number(cartaoB.dataset.ordem);
}

function aplicarFiltrosEOrdenacao() {
    const lista = document.getElementById('lista-reservas');
    const termoBusca = document.getElementById('busca-cliente').value.trim().toLowerCase();
    const filtroModalidade = document.getElementById('filtro-modalidade').value;
    const criterioOrdenacao = document.getElementById('ordenar-lista').value;

    const cartoes = Array.from(lista.querySelectorAll('.card-reserva'));

    cartoes.sort(function (a, b) {
        return compararCartoes(a, b, criterioOrdenacao);
    });

    let visiveis = 0;

    cartoes.forEach(function (cartao) {
        lista.appendChild(cartao);

        const correspondeNome = cartao.dataset.nome.toLowerCase().includes(termoBusca);
        const correspondeLocal = filtroModalidade === 'todos' ||
            cartao.dataset.modalidade === filtroModalidade;

        if (correspondeNome && correspondeLocal) {
            cartao.classList.remove('oculto');
            visiveis += 1;
        } else {
            cartao.classList.add('oculto');
        }
    });

    atualizarMensagemListaVazia(cartoes.length, visiveis);
    atualizarResumo();
}
