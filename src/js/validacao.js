// Validação dos campos obrigatórios e exibição de mensagens via DOM (RF03).

function limparErros() {
    const mensagens = document.getElementById('mensagens');
    mensagens.textContent = '';

    const camposComErro = document.querySelectorAll('.erro');
    camposComErro.forEach(function (campo) {
        campo.classList.remove('erro');
    });
}

function marcarErroGrupo(nomeGrupo) {
    const opcoes = document.querySelectorAll('input[name="' + nomeGrupo + '"]');
    opcoes.forEach(function (opcao) {
        opcao.classList.add('erro');
    });
}

function validarReserva(dados) {
    const problemas = [];

    if (dados.nome === '') {
        problemas.push({
            mensagem: 'Informe o nome do cliente.',
            campo: document.getElementById('nome')
        });
    }

    if (dados.servicoValor === '') {
        problemas.push({
            mensagem: 'Selecione o serviço principal.',
            campo: document.getElementById('servico')
        });
    }

    if (dados.profissional === null) {
        problemas.push({
            mensagem: 'Escolha a categoria do profissional.',
            grupo: 'profissional'
        });
    }

    if (
        !Number.isInteger(dados.quantidade) ||
        dados.quantidade < 1 ||
        dados.quantidade > 5
    ) {
        problemas.push({
            mensagem: 'A quantidade de vagas deve estar entre 1 e 5.',
            campo: document.getElementById('quantidade')
        });
    }

    if (dados.modalidade === null) {
        problemas.push({
            mensagem: 'Selecione o local do atendimento.',
            grupo: 'modalidade'
        });
    }

    if (dados.horario === '') {
        problemas.push({
            mensagem: 'Informe o horário desejado.',
            campo: document.getElementById('horario')
        });
    }

    return problemas;
}

function exibirErros(problemas) {
    const mensagens = document.getElementById('mensagens');

    for (const problema of problemas) {
        const paragrafo = criarElemento('p', problema.mensagem, 'erro-mensagem');
        mensagens.appendChild(paragrafo);

        if (problema.campo) {
            problema.campo.classList.add('erro');
        }

        if (problema.grupo) {
            marcarErroGrupo(problema.grupo);
        }
    }
}
