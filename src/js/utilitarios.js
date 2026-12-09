/* ==========================================================================
   UTILITÁRIOS PUROS, FORMATAÇÃO E CRIAÇÃO SEGURA DE ELEMENTOS DOM
   Evoluído de src/js/utilitarios.js (preservando formatarMoeda e criarElemento).
   ========================================================================== */

const formatadorMoeda = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
});

// Recebe valor em centavos inteiros para evitar erro de ponto flutuante.
function formatarMoeda(centavos) {
    const seguro = Number.isFinite(centavos) ? centavos : 0;
    return formatadorMoeda.format(seguro / 100);
}

// Cria elemento textual seguro usando textContent (jamais interpreta texto do usuário como HTML).
function criarElemento(tipoElemento, texto, classe = '') {
    const elemento = document.createElement(tipoElemento);
    if (texto !== undefined && texto !== null) {
        elemento.textContent = String(texto);
    }
    if (classe) {
        elemento.className = classe;
    }
    return elemento;
}

function criarBotaoAcao(acao, rotulo, id, classe = '') {
    const botao = criarElemento('button', rotulo, classe ? `botao ${classe}` : 'botao');
    botao.type = 'button';
    botao.dataset.acao = acao;
    if (id !== undefined && id !== null) {
        botao.dataset.id = id;
    }
    return botao;
}

function obterPorId(id) {
    return document.getElementById(id);
}

function reaisParaCentavos(valorTexto) {
    const normalizado = String(valorTexto ?? '').trim().replace(',', '.');
    if (normalizado === '') {
        return NaN;
    }
    const numero = Number(normalizado);
    if (!Number.isFinite(numero)) {
        return NaN;
    }
    return Math.round(numero * 100);
}

function centavosParaInput(centavos) {
    const seguro = Number.isFinite(centavos) ? centavos : 0;
    return (seguro / 100).toFixed(2);
}

function hojeISO() {
    const agora = new Date();
    const ano = agora.getFullYear();
    const mes = String(agora.getMonth() + 1).padStart(2, '0');
    const dia = String(agora.getDate()).padStart(2, '0');
    return `${ano}-${mes}-${dia}`;
}

function horaAtualHHMM() {
    const agora = new Date();
    const horas = String(agora.getHours()).padStart(2, '0');
    const minutos = String(agora.getMinutes()).padStart(2, '0');
    return `${horas}:${minutos}`;
}

function formatarDataBR(dataIso) {
    if (!dataIso || !/^\d{4}-\d{2}-\d{2}$/.test(dataIso)) {
        return '';
    }
    return dataIso.split('-').reverse().join('/');
}

function normalizarTexto(texto) {
    return String(texto ?? '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim();
}

function horaParaMinutos(horario) {
    const texto = String(horario ?? '');
    if (!/^\d{2}:\d{2}$/.test(texto)) {
        return NaN;
    }
    const horas = Number(texto.slice(0, 2));
    const minutos = Number(texto.slice(3, 5));
    if (horas > 23 || minutos > 59) {
        return NaN;
    }
    return horas * 60 + minutos;
}

function minutosParaHora(totalMinutos) {
    const horas = String(Math.floor(totalMinutos / 60)).padStart(2, '0');
    const minutos = String(totalMinutos % 60).padStart(2, '0');
    return `${horas}:${minutos}`;
}

function pertenceA(objeto, chave) {
    return Object.prototype.hasOwnProperty.call(objeto, chave);
}

function gerarId(prefixo = 'reg') {
    if (globalThis.crypto && typeof globalThis.crypto.randomUUID === 'function') {
        return globalThis.crypto.randomUUID();
    }
    return `${prefixo}-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

// Protege exportações CSV contra injeção de fórmulas em planilhas.
function escaparCampoCsv(valor) {
    let texto = String(valor ?? '');
    if (/^\s*[=+\-@\t\r]/.test(texto)) {
        texto = "'" + texto;
    }
    return '"' + texto.replaceAll('"', '""') + '"';
}

function baixarCsv(nomeArquivo, cabecalho, linhas) {
    const conteudo = [cabecalho, ...linhas]
        .map(linha => linha.map(escaparCampoCsv).join(';'))
        .join('\r\n');
    const blob = new Blob(['\ufeff' + conteudo], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = nomeArquivo;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), CONFIGURACAO.atrasoRevogacaoBlobMs);
}

function preencherOpcoesSelect(select, itens, mapearOpcao, valorPreferido = select.value) {
    while (select.options.length > 1) {
        select.remove(1);
    }
    for (const item of itens) {
        const { valor, rotulo, dataset } = mapearOpcao(item);
        const opcao = criarElemento('option', rotulo);
        opcao.value = valor;
        if (dataset) {
            for (const [chave, dado] of Object.entries(dataset)) {
                opcao.dataset[chave] = dado;
            }
        }
        select.append(opcao);
    }
    select.value = [...select.options].some(o => o.value === valorPreferido) ? valorPreferido : '';
}

function preencherListaSimples(containerId, linhas, mensagemVazia) {
    const container = obterPorId(containerId);
    if (linhas.length === 0) {
        container.replaceChildren(criarElemento('p', mensagemVazia, 'aviso-local'));
        return;
    }
    container.replaceChildren(...linhas);
}
