// Funções utilitárias de formatação e leitura/criação segura de elementos no DOM.

function formatarMoeda(valor) {
    return valor.toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    });
}

function criarElemento(tag, texto, classes = []) {
    const elemento = document.createElement(tag);

    if (texto !== undefined && texto !== null && texto !== '') {
        elemento.textContent = texto;
    }

    if (typeof classes === 'string' && classes !== '') {
        elemento.classList.add(classes);
    } else if (Array.isArray(classes)) {
        for (const classe of classes) {
            if (classe) {
                elemento.classList.add(classe);
            }
        }
    }

    return elemento;
}

function obterRadioMarcado(nomeGrupo) {
    const opcoes = document.querySelectorAll('input[name="' + nomeGrupo + '"]');

    for (const opcao of opcoes) {
        if (opcao.checked) {
            return opcao;
        }
    }

    return null;
}

function obterAdicionaisMarcados() {
    const marcados = document.querySelectorAll('input[name="adicional"]:checked');
    const nomes = [];
    let soma = 0;

    marcados.forEach(function (item) {
        nomes.push(item.value);
        soma += Number(item.dataset.preco) || 0;
    });

    return {
        nomes: nomes,
        soma: soma
    };
}
