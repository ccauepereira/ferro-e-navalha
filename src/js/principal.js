// Orquestração principal: tema claro/escuro, cadastro, edição, modal de confirmação e eventos.

let cartaoEmEdicao = null;
let cartaoParaRemover = null;
let contadorOrdem = 1;

function aplicarTema(tema) {
    const botaoTema = document.getElementById('btn-tema');
    const textoTema = document.getElementById('texto-tema');
    const temaClaroAtivo = tema === 'claro';

    document.body.classList.toggle('tema-claro', temaClaroAtivo);
    botaoTema.setAttribute('aria-pressed', String(temaClaroAtivo));
    textoTema.textContent = temaClaroAtivo ? 'Tema Escuro' : 'Tema Claro';
}

function inicializarTema() {
    const temaSalvo = localStorage.getItem('ferroNavalhaTema') || 'escuro';
    aplicarTema(temaSalvo);
}

function alternarTema() {
    const proximoTema = document.body.classList.contains('tema-claro')
        ? 'escuro'
        : 'claro';
    aplicarTema(proximoTema);
    localStorage.setItem('ferroNavalhaTema', proximoTema);
}

function iniciarEdicaoCartao(cartao) {
    cartaoEmEdicao = cartao;
    const dados = JSON.parse(cartao.dataset.dados);
    preencherFormularioParaEdicao(dados);
}

function cancelarEdicao() {
    cartaoEmEdicao = null;
    limparFormulario();
    document.getElementById('nome').focus();
}

function abrirModalRemocao(cartao) {
    cartaoParaRemover = cartao;
    const dados = JSON.parse(cartao.dataset.dados);
    const descricao = document.getElementById('modal-descricao');

    descricao.textContent = 'Deseja remover o agendamento de ' + dados.nome +
        ' (' + dados.servicoNome + ' às ' + dados.horario + ')? Esta ação não poderá ser desfeita.';

    document.getElementById('modal-confirmacao').classList.remove('oculto');
    document.getElementById('btn-cancelar-remocao').focus();
}

function fecharModalRemocao() {
    cartaoParaRemover = null;
    document.getElementById('modal-confirmacao').classList.add('oculto');
}

function confirmarRemocao() {
    if (cartaoParaRemover) {
        if (cartaoEmEdicao === cartaoParaRemover) {
            cartaoEmEdicao = null;
            limparFormulario();
        }
        cartaoParaRemover.remove();
    }

    fecharModalRemocao();
    aplicarFiltrosEOrdenacao();
}

function registrarOuAtualizarReserva(evento) {
    evento.preventDefault();
    limparErros();

    const dados = lerFormulario();
    const problemas = validarReserva(dados);

    if (problemas.length > 0) {
        exibirErros(problemas);
        return;
    }

    const subtotal = calcularSubtotal(
        dados.precoServico,
        dados.precoProfissional,
        dados.adicionais.soma,
        dados.quantidade
    );

    if (cartaoEmEdicao) {
        preencherConteudoCartao(cartaoEmEdicao, dados, subtotal);
        cartaoEmEdicao = null;
    } else {
        const lista = document.getElementById('lista-reservas');
        const novoCartao = criarCartaoReserva(dados, subtotal, contadorOrdem);
        contadorOrdem += 1;
        lista.appendChild(novoCartao);
    }

    limparFormulario();
    aplicarFiltrosEOrdenacao();
    document.getElementById('nome').focus();
}

// Eventos do formulário e controles
const formulario = document.getElementById('form-reserva');
formulario.addEventListener('submit', registrarOuAtualizarReserva);
formulario.addEventListener('input', function () {
    atualizarPrioridade();
    atualizarPreviaTempoReal();
});
formulario.addEventListener('change', atualizarPreviaTempoReal);

document.getElementById('btn-limpar').addEventListener('click', function () {
    cartaoEmEdicao = null;
    limparFormulario();
    document.getElementById('nome').focus();
});

document.getElementById('btn-cancelar-edicao').addEventListener('click', cancelarEdicao);
document.getElementById('btn-tema').addEventListener('click', alternarTema);

// Eventos de busca, filtro e ordenação
document.getElementById('busca-cliente').addEventListener('input', aplicarFiltrosEOrdenacao);
document.getElementById('filtro-modalidade').addEventListener('change', aplicarFiltrosEOrdenacao);
document.getElementById('ordenar-lista').addEventListener('change', aplicarFiltrosEOrdenacao);

// Eventos da modal de confirmação
const modalConfirmacao = document.getElementById('modal-confirmacao');
document.getElementById('btn-cancelar-remocao').addEventListener('click', fecharModalRemocao);
document.getElementById('btn-confirmar-remocao').addEventListener('click', confirmarRemocao);

modalConfirmacao.addEventListener('click', function (evento) {
    if (evento.target === modalConfirmacao) {
        fecharModalRemocao();
    }
});

document.addEventListener('keydown', function (evento) {
    if (evento.key === 'Escape' && !modalConfirmacao.classList.contains('oculto')) {
        fecharModalRemocao();
    }
});

// Inicialização da página
inicializarTema();
atualizarPrioridade();
atualizarPreviaTempoReal();
aplicarFiltrosEOrdenacao();
