// Leitura, preenchimento, limpeza e atualização ao vivo do formulário (RF01, RF02, RF08).

function lerFormulario() {
    const campoNome = document.getElementById('nome');
    const campoTelefone = document.getElementById('telefone');
    const campoServico = document.getElementById('servico');
    const campoQuantidade = document.getElementById('quantidade');
    const campoPrioridade = document.getElementById('prioridade');
    const campoHorario = document.getElementById('horario');
    const campoObservacoes = document.getElementById('observacoes');

    const radioProfissional = obterRadioMarcado('profissional');
    const radioModalidade = obterRadioMarcado('modalidade');
    const adicionais = obterAdicionaisMarcados();

    const opcaoServico = campoServico.options[campoServico.selectedIndex];
    const precoServico = opcaoServico && opcaoServico.dataset.preco
        ? Number(opcaoServico.dataset.preco)
        : 0;
    const precoProfissional = radioProfissional
        ? Number(radioProfissional.dataset.preco) || 0
        : 0;

    const quantidadeBruta = Number(campoQuantidade.value);

    return {
        nome: campoNome.value.trim(),
        telefone: campoTelefone.value.trim(),
        servicoValor: campoServico.value,
        servicoNome: opcaoServico ? opcaoServico.value : '',
        precoServico: precoServico,
        profissional: radioProfissional ? radioProfissional.value : null,
        precoProfissional: precoProfissional,
        quantidade: quantidadeBruta,
        adicionais: adicionais,
        prioridade: Number(campoPrioridade.value),
        modalidade: radioModalidade ? radioModalidade.value : null,
        horario: campoHorario.value,
        observacoes: campoObservacoes.value.trim()
    };
}

function atualizarPrioridade() {
    const campoPrioridade = document.getElementById('prioridade');
    const valorPrioridade = document.getElementById('valor-prioridade');
    valorPrioridade.textContent = campoPrioridade.value;
}

function atualizarPreviaTempoReal() {
    const dados = lerFormulario();
    const valorTempoReal = document.getElementById('valor-tempo-real');
    const quantidadeValida = Number.isInteger(dados.quantidade) &&
        dados.quantidade >= 1 &&
        dados.quantidade <= 5
        ? dados.quantidade
        : 1;

    const estimativa = calcularSubtotal(
        dados.precoServico,
        dados.precoProfissional,
        dados.adicionais.soma,
        quantidadeValida
    );

    valorTempoReal.textContent = formatarMoeda(estimativa);
}

function marcarOpcaoPorValor(nomeGrupo, valor) {
    const opcoes = document.querySelectorAll('input[name="' + nomeGrupo + '"]');
    opcoes.forEach(function (opcao) {
        opcao.checked = opcao.value === valor;
    });
}

function preencherFormularioParaEdicao(dados) {
    document.getElementById('nome').value = dados.nome;
    document.getElementById('telefone').value = dados.telefone;
    document.getElementById('servico').value = dados.servicoValor;
    document.getElementById('quantidade').value = dados.quantidade;
    document.getElementById('prioridade').value = dados.prioridade;
    document.getElementById('horario').value = dados.horario;
    document.getElementById('observacoes').value = dados.observacoes;

    marcarOpcaoPorValor('profissional', dados.profissional);
    marcarOpcaoPorValor('modalidade', dados.modalidade);

    const checkboxes = document.querySelectorAll('input[name="adicional"]');
    checkboxes.forEach(function (checkbox) {
        checkbox.checked = dados.adicionais.nomes.includes(checkbox.value);
    });

    atualizarPrioridade();
    atualizarPreviaTempoReal();
    limparErros();

    document.getElementById('btn-adicionar').textContent = 'Salvar Alterações';
    document.getElementById('btn-cancelar-edicao').classList.remove('oculto');
    document.getElementById('nome').focus();
}

function limparFormulario() {
    document.getElementById('nome').value = '';
    document.getElementById('telefone').value = '';
    document.getElementById('servico').value = '';
    document.getElementById('quantidade').value = 1;
    document.getElementById('prioridade').value = 0;
    document.getElementById('horario').value = '';
    document.getElementById('observacoes').value = '';

    const opcoes = document.querySelectorAll('input[type="radio"], input[name="adicional"]');
    opcoes.forEach(function (campo) {
        campo.checked = false;
    });

    document.getElementById('btn-adicionar').textContent = 'Confirmar Agendamento';
    document.getElementById('btn-cancelar-edicao').classList.add('oculto');

    atualizarPrioridade();
    atualizarPreviaTempoReal();
    limparErros();
}
