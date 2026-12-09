import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const RAIZ = path.resolve(__dirname, '..');

function criarContextoDominio(storageMap = new Map()) {
    const localStorageMock = {
        getItem(chave) { return storageMap.has(chave) ? storageMap.get(chave) : null; },
        setItem(chave, valor) { storageMap.set(chave, String(valor)); },
        removeItem(chave) { storageMap.delete(chave); }
    };

    const contexto = vm.createContext({
        console,
        Intl,
        Date,
        Math,
        Number,
        String,
        Array,
        Object,
        Map,
        Set,
        RegExp,
        Error,
        JSON,
        Promise,
        URLSearchParams,
        AbortController,
        setTimeout,
        clearTimeout,
        localStorage: localStorageMock,
        globalThis: null
    });
    contexto.globalThis = contexto;

    const arquivos = [
        'configuracao.js',
        'utilitarios.js',
        'calculos.js',
        'validacao.js',
        'fabricas.js',
        'api.js',
        'servicos.js'
    ];
    for (const arq of arquivos) {
        const codigo = fs.readFileSync(path.join(RAIZ, 'src', 'js', arq), 'utf8');
        vm.runInContext(codigo, contexto, { filename: arq });
    }
    const exports = vm.runInContext(`({
        CONFIGURACAO, SERVICOS_INICIAIS, ADICIONAIS_INICIAIS, ErroAplicacao,
        reaisParaCentavos, formatarMoeda, escaparCampoCsv,
        CalculadoraDominio, ValidadorDominio, FabricaEntidades,
        RepositorioArmazenamentoLocal, AdaptadorApiLocal, AdaptadorApiHttp, FachadaBarbearia
    })`, contexto);
    return { contexto: exports, storageMap, localStorageMock };
}

function dataFuturaISO(dias = 2) {
    const d = new Date();
    d.setDate(d.getDate() + dias);
    return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
}

const resultados = [];

async function testar(nome, fn) {
    await fn();
    resultados.push(nome);
    console.log(`[PASSOU] ${nome}`);
}

async function executar() {
    const distHtml = fs.readFileSync(path.join(RAIZ, 'dist', 'index.html'), 'utf8');
    const distCss = fs.readFileSync(path.join(RAIZ, 'dist', 'style.css'), 'utf8');
    const distJs = fs.readFileSync(path.join(RAIZ, 'dist', 'script.js'), 'utf8');
    const distAutocontido = fs.readFileSync(path.join(RAIZ, 'dist', 'autocontido.html'), 'utf8');

    /* --- Integridade de build e arquitetura --- */
    await testar('01. Integridade dos artefatos gerados: dist/ corresponde exatamente a src/', () => {
        const antes = {
            html: distHtml,
            css: distCss,
            js: distJs,
            autocontido: distAutocontido
        };
        execFileSync(process.execPath, [path.join(RAIZ, 'scripts', 'build.mjs')], { stdio: 'pipe' });
        assert.equal(fs.readFileSync(path.join(RAIZ, 'dist', 'index.html'), 'utf8'), antes.html, 'dist/index.html dessincronizado de src/');
        assert.equal(fs.readFileSync(path.join(RAIZ, 'dist', 'style.css'), 'utf8'), antes.css, 'dist/style.css dessincronizado de src/');
        assert.equal(fs.readFileSync(path.join(RAIZ, 'dist', 'script.js'), 'utf8'), antes.js, 'dist/script.js dessincronizado de src/');
        assert.equal(fs.readFileSync(path.join(RAIZ, 'dist', 'autocontido.html'), 'utf8'), antes.autocontido, 'dist/autocontido.html dessincronizado de src/');
    });

    await testar('02. Segurança estática: zero innerHTML, alert, confirm, legado Byte Burger e gradientes', () => {
        const jsSemComentarios = distJs.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
        assert.equal(/\binnerHTML\b/.test(jsSemComentarios), false);
        assert.equal(/\bwindow\.alert\s*\(|\balert\s*\(/.test(jsSemComentarios), false);
        assert.equal(/\bwindow\.confirm\s*\(|\bconfirm\s*\(/.test(jsSemComentarios), false);
        assert.equal(/formulario-pedido|valor-pimenta|precoLanche|precoTamanho/.test(jsSemComentarios), false);
        assert.equal(/linear-gradient|radial-gradient|backdrop-filter/i.test(distCss), false);
    });

    /* --- Testes unitários de valores monetários em centavos --- */
    await testar('03. Valores monetários: centavos inteiros, deduplicação de adicionais e sem erro de ponto flutuante', () => {
        const { contexto } = criarContextoDominio();
        const { CalculadoraDominio, SERVICOS_INICIAIS, ADICIONAIS_INICIAIS, reaisParaCentavos, formatarMoeda } = contexto;

        assert.equal(reaisParaCentavos('19,99'), 1999);
        assert.equal(reaisParaCentavos('0.10') + reaisParaCentavos('0.20'), 30);
        assert.equal(Number.isNaN(reaisParaCentavos('')), true);
        assert.match(formatarMoeda(11000), /110,00/);

        // COMBO (8500) + MASTER (2500) + SOBRANCELHA (1500, duplicado deve contar 1x) + CAFE (0) = 12500 * 3 = 37500
        const total = CalculadoraDominio.calcularValorCentavos(
            { servicoId: 'COMBO', categoriaProfissional: 'MASTER', adicionaisIds: ['SOBRANCELHA', 'SOBRANCELHA', 'CAFE'], quantidade: 3 },
            SERVICOS_INICIAIS,
            ADICIONAIS_INICIAIS
        );
        assert.equal(total, 37500);

        // Quantidade fora da faixa (0 ou 6) retorna 0 defensivamente
        assert.equal(CalculadoraDominio.calcularValorCentavos({ servicoId: 'SOCIAL', categoriaProfissional: 'JUNIOR', adicionaisIds: [], quantidade: 0 }, SERVICOS_INICIAIS, ADICIONAIS_INICIAIS), 0);
        assert.equal(CalculadoraDominio.calcularValorCentavos({ servicoId: 'SOCIAL', categoriaProfissional: 'JUNIOR', adicionaisIds: [], quantidade: 6 }, SERVICOS_INICIAIS, ADICIONAIS_INICIAIS), 0);
    });

    /* --- Testes de fronteira do expediente (09:00–21:00) --- */
    await testar('04. Fronteiras do expediente: 08:59 rejeitado, 09:00 aceito, 20:30+30m=21:00 aceito, 20:31+30m rejeitado', () => {
        const { contexto } = criarContextoDominio();
        const { FabricaEntidades, SERVICOS_INICIAIS, ADICIONAIS_INICIAIS } = contexto;
        const ctx = { servicos: SERVICOS_INICIAIS, adicionais: ADICIONAIS_INICIAIS, profissionais: [] };
        const base = {
            clienteId: null, clienteNome: 'Cliente Fronteira', telefone: '',
            servicoId: 'SOCIAL', categoriaProfissional: 'JUNIOR', profissionalId: null,
            adicionaisIds: [], quantidade: 1, prioridade: 0, modalidade: 'BARBEARIA',
            data: dataFuturaISO(3), horario: '09:00', observacoes: ''
        };

        // 09:00 exato -> aceito
        const agAbertura = FabricaEntidades.criarAgendamento({ ...base, horario: '09:00' }, ctx);
        assert.equal(agAbertura.horario, '09:00');
        assert.equal(agAbertura.duracaoMinutos, 30);

        // 08:59 -> rejeitado
        assert.throws(() => FabricaEntidades.criarAgendamento({ ...base, horario: '08:59' }, ctx), /expediente/i);

        // 20:30 + 30 min = 21:00 exato -> aceito
        const agFechamentoExato = FabricaEntidades.criarAgendamento({ ...base, horario: '20:30' }, ctx);
        assert.equal(agFechamentoExato.horario, '20:30');

        // 20:31 + 30 min = 21:01 -> rejeitado
        assert.throws(() => FabricaEntidades.criarAgendamento({ ...base, horario: '20:31' }, ctx), /ultrapassa/i);

        // 21:00 início -> rejeitado
        assert.throws(() => FabricaEntidades.criarAgendamento({ ...base, horario: '21:00' }, ctx), /expediente/i);
    });

    /* --- Testes de sobreposição de horários --- */
    await testar('05. Sobreposição de horários: parcial/exata bloqueada, adjacente permitida, barbeiros distintos e cancelados permitidos', () => {
        const { contexto } = criarContextoDominio();
        const { ValidadorDominio } = contexto;
        const data = dataFuturaISO(4);

        const existentes = [
            { id: 'a1', data, horario: '10:00', duracaoMinutos: 60, profissionalId: 'p1', status: 'AGENDADO' },
            { id: 'a2', data, horario: '14:00', duracaoMinutos: 30, profissionalId: 'p1', status: 'CANCELADO' },
            { id: 'a3', data, horario: '15:00', duracaoMinutos: 30, profissionalId: null, status: 'AGENDADO' }
        ];

        // Sobreposição parcial (10:30–11:00 com 10:00–11:00) -> bloqueia
        assert.throws(
            () => ValidadorDominio.validarDisponibilidade({ id: 'novo', data, horario: '10:30', duracaoMinutos: 30, profissionalId: 'p1', status: 'AGENDADO' }, existentes),
            err => err.codigo === 'CONFLITO_HORARIO'
        );

        // Intervalo adjacente exato (11:00–11:30 após 10:00–11:00) -> permite
        assert.doesNotThrow(() => ValidadorDominio.validarDisponibilidade({ id: 'novo', data, horario: '11:00', duracaoMinutos: 30, profissionalId: 'p1', status: 'AGENDADO' }, existentes));

        // Outro profissional no mesmo horário (10:00 com p2) -> permite
        assert.doesNotThrow(() => ValidadorDominio.validarDisponibilidade({ id: 'novo', data, horario: '10:00', duracaoMinutos: 60, profissionalId: 'p2', status: 'AGENDADO' }, existentes));

        // Horário ocupado apenas por CANCELADO (14:00 com p1) -> permite
        assert.doesNotThrow(() => ValidadorDominio.validarDisponibilidade({ id: 'novo', data, horario: '14:00', duracaoMinutos: 30, profissionalId: 'p1', status: 'AGENDADO' }, existentes));

        // Dois sem profissional definido no mesmo intervalo (15:00) -> bloqueia
        assert.throws(
            () => ValidadorDominio.validarDisponibilidade({ id: 'novo', data, horario: '15:15', duracaoMinutos: 30, profissionalId: null, status: 'AGENDADO' }, existentes),
            err => err.codigo === 'CONFLITO_HORARIO'
        );
    });

    /* --- Testes de pagamentos, estornos e integridade referencial --- */
    await testar('06. Pagamentos e estornos: regras de estado ATENDIDO, unicidade e bloqueio de edição/exclusão', async () => {
        const { contexto, localStorageMock } = criarContextoDominio();
        const { AdaptadorApiLocal, FachadaBarbearia, CONFIGURACAO } = contexto;
        const api = new AdaptadorApiLocal(localStorageMock, CONFIGURACAO.chavesArmazenamento);
        const fachada = new FachadaBarbearia(api);
        await fachada.carregarTudo();

        const cliente = await fachada.salvarCliente({ nome: 'Carlos Silva', telefone: '(85) 99999-1111', email: '', observacoes: '' });
        const prof = await fachada.salvarProfissional({ nome: 'João Barber', especialidade: 'Corte', categoria: 'SENIOR', disponibilidade: 'Seg–Sáb' });

        const ag = await fachada.salvarAgendamento({
            clienteId: cliente.id, clienteNome: cliente.nome, telefone: cliente.telefone,
            salvarNovoCliente: false, servicoId: 'SOCIAL', categoriaProfissional: 'SENIOR',
            profissionalId: prof.id, adicionaisIds: [], quantidade: 1, prioridade: 2,
            modalidade: 'BARBEARIA', data: dataFuturaISO(5), horario: '10:00', observacoes: ''
        });

        // Pagamento em AGENDADO deve ser rejeitado
        await assert.rejects(() => fachada.registrarPagamento(ag.id, 'PIX'), err => err.codigo === 'INTEGRIDADE');

        // Concluir e pagar
        await fachada.alterarStatusAgendamento(ag.id, 'ATENDIDO');
        const pag = await fachada.registrarPagamento(ag.id, 'PIX');
        assert.equal(pag.valorCentavos, 5000); // SOCIAL 4000 + SENIOR 1000

        // Pagamento duplicado rejeitado
        await assert.rejects(() => fachada.registrarPagamento(ag.id, 'DINHEIRO'), err => err.codigo === 'CONFLITO');

        // Editar, reabrir e excluir agendamento pago bloqueados
        await assert.rejects(() => fachada.alterarStatusAgendamento(ag.id, 'AGENDADO'), err => err.codigo === 'INTEGRIDADE');
        await assert.rejects(() => fachada.excluirAgendamento(ag.id), err => err.codigo === 'INTEGRIDADE');

        // Consultar resumo financeiro via fachada
        const resumo = await fachada.obterResumoFinanceiro();
        assert.equal(resumo.recebidoCentavos, 5000);
        assert.equal(resumo.quantidadePagamentos, 1);

        // Estornar libera reabertura e exclusão
        await fachada.removerPagamento(pag.id);
        await fachada.alterarStatusAgendamento(ag.id, 'AGENDADO');
        await fachada.excluirAgendamento(ag.id);

        // Sem vínculos, cliente e profissional podem ser excluídos
        await fachada.excluirCliente(cliente.id);
        await fachada.excluirProfissional(prof.id);
    });

    /* --- Testes de referências inválidas, CSV injection e corrupção de storage --- */
    await testar('07. Referências inválidas, proteção CSV contra fórmulas e detecção de storage corrompido', async () => {
        const { contexto, storageMap, localStorageMock } = criarContextoDominio();
        const { FabricaEntidades, RepositorioArmazenamentoLocal, SERVICOS_INICIAIS, ADICIONAIS_INICIAIS, escaparCampoCsv } = contexto;

        // Proteção contra injeção de fórmulas CSV (=, +, -, @ e com espaço inicial)
        assert.equal(escaparCampoCsv('=SUM(A1:A2)'), `"'=SUM(A1:A2)"`);
        assert.equal(escaparCampoCsv('  +cmd|test'), `"'  +cmd|test"`);
        assert.equal(escaparCampoCsv('-1+1'), `"'-1+1"`);
        assert.equal(escaparCampoCsv('@evil'), `"'@evil"`);
        assert.equal(escaparCampoCsv('Cliente "VIP"'), '"Cliente ""VIP"""');

        // Referências inválidas (serviço inativo, profissional inexistente, categoria divergente)
        const servicoInativo = { ...SERVICOS_INICIAIS[0], ativo: false };
        const profJunior = { id: 'p1', nome: 'Barbeiro', categoria: 'JUNIOR', ativo: true };
        const base = {
            clienteId: null, clienteNome: 'Teste', telefone: '',
            servicoId: servicoInativo.id, categoriaProfissional: 'SENIOR', profissionalId: 'p1',
            adicionaisIds: ['INEXISTENTE'], quantidade: 1, prioridade: 0, modalidade: 'BARBEARIA',
            data: dataFuturaISO(6), horario: '10:00', observacoes: ''
        };
        assert.throws(
            () => FabricaEntidades.criarAgendamento(base, { servicos: [servicoInativo], adicionais: ADICIONAIS_INICIAIS, profissionais: [profJunior] }),
            err => err.codigo === 'VALIDACAO' && err.detalhes.length >= 3
        );

        // Corrupção estrutural no localStorage (array com item inválido)
        storageMap.set('chave-corrompida', JSON.stringify([null, { semId: true }]));
        const repo = new RepositorioArmazenamentoLocal(localStorageMock, 'chave-corrompida');
        await assert.rejects(() => repo.listar(), err => err.codigo === 'ARMAZENAMENTO');
    });

    console.log(`\nTodos os ${resultados.length} testes unitários de domínio, integridade e segurança foram aprovados.`);
}

executar().catch(err => {
    console.error('Falha nos testes unitários:', err);
    process.exit(1);
});
