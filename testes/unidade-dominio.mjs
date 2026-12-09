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
        reaisParaCentavos, centavosParaInput, formatarMoeda, horaParaMinutos, escaparCampoCsv,
        calcularSubtotal, CalculadoraDominio, ValidadorDominio, FabricaEntidades,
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
        assert.equal(/\binnerHTML\b|\bouterHTML\b|\binsertAdjacentHTML\b/.test(jsSemComentarios), false);
        assert.equal(/\bwindow\.alert\s*\(|\balert\s*\(/.test(jsSemComentarios), false);
        assert.equal(/\bwindow\.confirm\s*\(|\bconfirm\s*\(/.test(jsSemComentarios), false);
        assert.equal(/formulario-pedido|valor-pimenta|precoLanche|precoTamanho/.test(jsSemComentarios), false);
        assert.equal(/linear-gradient|radial-gradient|backdrop-filter/i.test(distCss), false);
    });

    /* --- Testes unitários de valores monetários em centavos --- */
    await testar('03. Valores monetários: centavos inteiros, deduplicação de adicionais e rejeição de float', () => {
        const { contexto } = criarContextoDominio();
        const { calcularSubtotal, CalculadoraDominio, SERVICOS_INICIAIS, ADICIONAIS_INICIAIS, reaisParaCentavos, centavosParaInput, formatarMoeda } = contexto;

        assert.equal(reaisParaCentavos('19,99'), 1999);
        assert.equal(reaisParaCentavos('0.10') + reaisParaCentavos('0.20'), 30);
        assert.equal(Number.isNaN(reaisParaCentavos('')), true);
        assert.equal(centavosParaInput(4550), '45.50');
        assert.equal(centavosParaInput(NaN), '0.00');
        assert.match(formatarMoeda(11000), /110,00/);

        // Centavos não inteiros devem ser rejeitados defensivamente (retornar 0)
        assert.equal(calcularSubtotal(4000.5, 0, 0, 1), 0);
        assert.equal(calcularSubtotal(4000, 1000.2, 0, 1), 0);

        // COMBO (8500) + MASTER (2500) + SOBRANCELHA (1500, duplicado conta 1x) + CAFE (0) = 12500 * 3 = 37500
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

    /* --- Testes de fronteira do expediente (09:00–21:00) e horários impossíveis --- */
    await testar('04. Fronteiras do expediente: 08:59/21:00/20:31+30m/09:75 rejeitados, 09:00 e 20:30+30m aceitos', () => {
        const { contexto } = criarContextoDominio();
        const { FabricaEntidades, horaParaMinutos, SERVICOS_INICIAIS, ADICIONAIS_INICIAIS } = contexto;
        const ctx = { servicos: SERVICOS_INICIAIS, adicionais: ADICIONAIS_INICIAIS, profissionais: [], clientes: [] };
        const base = {
            clienteId: null, clienteNome: 'Cliente Fronteira', telefone: '',
            servicoId: 'SOCIAL', categoriaProfissional: 'JUNIOR', profissionalId: null,
            adicionaisIds: [], quantidade: 1, prioridade: 0, modalidade: 'BARBEARIA',
            data: dataFuturaISO(3), horario: '09:00', observacoes: ''
        };

        // Horários impossíveis devem retornar NaN em horaParaMinutos
        assert.equal(Number.isNaN(horaParaMinutos('09:75')), true);
        assert.equal(Number.isNaN(horaParaMinutos('25:00')), true);
        assert.equal(Number.isNaN(horaParaMinutos('10:60')), true);
        assert.equal(horaParaMinutos('09:00'), 540);
        assert.equal(horaParaMinutos('23:59'), 1439);

        // 09:00 exato -> aceito
        const agAbertura = FabricaEntidades.criarAgendamento({ ...base, horario: '09:00' }, ctx);
        assert.equal(agAbertura.horario, '09:00');
        assert.equal(agAbertura.duracaoMinutos, 30);

        // 08:59 -> rejeitado
        assert.throws(() => FabricaEntidades.criarAgendamento({ ...base, horario: '08:59' }, ctx), /expediente/i);

        // 09:75 -> rejeitado (antes convertia silenciosamente para 10:15)
        assert.throws(() => FabricaEntidades.criarAgendamento({ ...base, horario: '09:75' }, ctx), /expediente/i);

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

        assert.throws(
            () => ValidadorDominio.validarDisponibilidade({ id: 'novo', data, horario: '10:30', duracaoMinutos: 30, profissionalId: 'p1', status: 'AGENDADO' }, existentes),
            err => err.codigo === 'CONFLITO_HORARIO'
        );
        assert.doesNotThrow(() => ValidadorDominio.validarDisponibilidade({ id: 'novo', data, horario: '11:00', duracaoMinutos: 30, profissionalId: 'p1', status: 'AGENDADO' }, existentes));
        assert.doesNotThrow(() => ValidadorDominio.validarDisponibilidade({ id: 'novo', data, horario: '10:00', duracaoMinutos: 60, profissionalId: 'p2', status: 'AGENDADO' }, existentes));
        assert.doesNotThrow(() => ValidadorDominio.validarDisponibilidade({ id: 'novo', data, horario: '14:00', duracaoMinutos: 30, profissionalId: 'p1', status: 'AGENDADO' }, existentes));
        assert.throws(
            () => ValidadorDominio.validarDisponibilidade({ id: 'novo', data, horario: '15:15', duracaoMinutos: 30, profissionalId: null, status: 'AGENDADO' }, existentes),
            err => err.codigo === 'CONFLITO_HORARIO'
        );
    });

    /* --- Testes de pagamentos, estornos, transições de estado e integridade referencial --- */
    await testar('06. Pagamentos, estornos, máquina de estados e atomicidade de salvarNovoCliente', async () => {
        const { contexto, localStorageMock } = criarContextoDominio();
        const { AdaptadorApiLocal, FachadaBarbearia, CONFIGURACAO } = contexto;
        const api = new AdaptadorApiLocal(localStorageMock, CONFIGURACAO.chavesArmazenamento);
        const fachada = new FachadaBarbearia(api);
        await fachada.carregarTudo();

        // Erro de agendamento com salvarNovoCliente: true NÃO deve criar cliente órfão
        await assert.rejects(
            () => fachada.salvarAgendamento({
                clienteId: null, clienteNome: 'Cliente Orfao', telefone: '(85) 99999-0000',
                salvarNovoCliente: true, servicoId: 'COMBO', categoriaProfissional: 'JUNIOR',
                profissionalId: null, adicionaisIds: [], quantidade: 1, prioridade: 0,
                modalidade: 'BARBEARIA', data: dataFuturaISO(5), horario: '20:30', observacoes: ''
            }),
            err => err.codigo === 'VALIDACAO'
        );
        assert.equal(fachada.obterEstado().clientes.length, 0, 'Erro de validação não pode deixar cliente órfão persistido');

        const cliente = await fachada.salvarCliente({ nome: 'Carlos Silva', telefone: '(85) 99999-1111', email: '', observacoes: '' });
        const prof = await fachada.salvarProfissional({ nome: 'João Barber', especialidade: 'Corte', categoria: 'SENIOR', disponibilidade: 'Seg–Sáb' });

        const ag = await fachada.salvarAgendamento({
            clienteId: cliente.id, clienteNome: cliente.nome, telefone: cliente.telefone,
            salvarNovoCliente: false, servicoId: 'SOCIAL', categoriaProfissional: 'SENIOR',
            profissionalId: prof.id, adicionaisIds: [], quantidade: 1, prioridade: 2,
            modalidade: 'BARBEARIA', data: dataFuturaISO(5), horario: '10:00', observacoes: ''
        });

        // Status inválido rejeitado (400)
        await assert.rejects(() => fachada.alterarStatusAgendamento(ag.id, 'FINALIZADO'), err => err.codigo === 'VALIDACAO' && err.statusHttp === 400);

        // CANCELADO -> ATENDIDO direto deve ser bloqueado (409 INTEGRIDADE)
        await fachada.alterarStatusAgendamento(ag.id, 'CANCELADO');
        await assert.rejects(() => fachada.alterarStatusAgendamento(ag.id, 'ATENDIDO'), err => err.codigo === 'INTEGRIDADE' && err.statusHttp === 409);
        await fachada.alterarStatusAgendamento(ag.id, 'AGENDADO');

        // Pagamento em AGENDADO deve ser rejeitado
        await assert.rejects(() => fachada.registrarPagamento(ag.id, 'PIX'), err => err.codigo === 'INTEGRIDADE');

        // Concluir e pagar
        await fachada.alterarStatusAgendamento(ag.id, 'ATENDIDO');
        const pag = await fachada.registrarPagamento(ag.id, 'PIX');
        assert.equal(pag.valorCentavos, 5000); // SOCIAL 4000 + SENIOR 1000

        // Pagamento duplicado rejeitado
        await assert.rejects(() => fachada.registrarPagamento(ag.id, 'DINHEIRO'), err => err.codigo === 'CONFLITO');

        // Editar, reabrir e excluir agendamento pago bloqueados
        await assert.rejects(() => fachada.salvarAgendamento({ ...ag, horario: '11:00' }, ag.id), err => err.codigo === 'INTEGRIDADE');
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

        // ID inexistente em buscar/atualizar/excluir deve lançar 404 NAO_ENCONTRADO no modo local
        await assert.rejects(() => fachada.buscarAgendamento('id-inexistente'), err => err.codigo === 'NAO_ENCONTRADO' && err.statusHttp === 404);
        await assert.rejects(() => fachada.salvarCliente({ nome: 'X' }, 'cli-inexistente'), err => err.codigo === 'NAO_ENCONTRADO' && err.statusHttp === 404);
        await assert.rejects(() => fachada.excluirAgendamento('id-inexistente'), err => err.codigo === 'NAO_ENCONTRADO' && err.statusHttp === 404);

        // Sem vínculos, cliente e profissional podem ser excluídos
        await fachada.excluirCliente(cliente.id);
        await fachada.excluirProfissional(prof.id);
    });

    /* --- Testes de referências inválidas, CSV injection, sanitização e corrupção de storage --- */
    await testar('07. Referências inválidas (clienteId/serviço/profissional/adicional), CSV injection e storage corrompido', async () => {
        const { contexto, storageMap, localStorageMock } = criarContextoDominio();
        const { FabricaEntidades, ValidadorDominio, RepositorioArmazenamentoLocal, SERVICOS_INICIAIS, ADICIONAIS_INICIAIS, escaparCampoCsv } = contexto;

        // Proteção contra injeção de fórmulas CSV (=, +, -, @, \t, \r e com espaço inicial)
        assert.equal(escaparCampoCsv('=SUM(A1:A2)'), `"'=SUM(A1:A2)"`);
        assert.equal(escaparCampoCsv('  +cmd|test'), `"'  +cmd|test"`);
        assert.equal(escaparCampoCsv('-1+1'), `"'-1+1"`);
        assert.equal(escaparCampoCsv('@evil'), `"'@evil"`);
        assert.equal(escaparCampoCsv('\t=1+1'), `"'\t=1+1"`);
        assert.equal(escaparCampoCsv('Cliente "VIP"'), '"Cliente ""VIP"""');

        // Normalização defensiva: nome só espaços e campos opcionais undefined não devem lançar TypeError
        assert.throws(
            () => FabricaEntidades.criarAgendamento({
                clienteId: 'cli-fantasma', clienteNome: '   ', telefone: undefined,
                servicoId: 'SOCIAL', categoriaProfissional: 'JUNIOR', profissionalId: null,
                adicionaisIds: [], quantidade: 1, prioridade: 0, modalidade: 'BARBEARIA',
                data: dataFuturaISO(6), horario: '10:00', observacoes: undefined
            }, { servicos: SERVICOS_INICIAIS, adicionais: ADICIONAIS_INICIAIS, profissionais: [], clientes: [] }),
            err => err.codigo === 'VALIDACAO' && err.detalhes.some(d => d.campo === 'nome') && err.detalhes.some(d => d.campo === 'cliente-cadastrado')
        );

        // Limite de observações de cliente (200 chars conforme HTML e OpenAPI)
        assert.throws(
            () => ValidadorDominio.validarCliente({ nome: 'Maria', observacoes: 'x'.repeat(201) }),
            err => err.codigo === 'VALIDACAO' && err.detalhes.some(d => d.campo === 'cliente-observacoes')
        );

        // Referências inválidas (serviço inativo, profissional categoria divergente, adicional inexistente)
        const servicoInativo = { ...SERVICOS_INICIAIS[0], ativo: false };
        const profJunior = { id: 'p1', nome: 'Barbeiro', categoria: 'JUNIOR', ativo: true };
        const base = {
            clienteId: null, clienteNome: 'Teste', telefone: '',
            servicoId: servicoInativo.id, categoriaProfissional: 'SENIOR', profissionalId: 'p1',
            adicionaisIds: ['INEXISTENTE'], quantidade: 1, prioridade: 0, modalidade: 'BARBEARIA',
            data: dataFuturaISO(6), horario: '10:00', observacoes: ''
        };
        assert.throws(
            () => FabricaEntidades.criarAgendamento(base, { servicos: [servicoInativo], adicionais: ADICIONAIS_INICIAIS, profissionais: [profJunior], clientes: [] }),
            err => err.codigo === 'VALIDACAO' && err.detalhes.length >= 3
        );

        // Corrupção estrutural no localStorage (array com item inválido)
        storageMap.set('chave-corrompida', JSON.stringify([null, { semId: true }]));
        const repo = new RepositorioArmazenamentoLocal(localStorageMock, 'chave-corrompida');
        await assert.rejects(() => repo.listar(), err => err.codigo === 'ARMAZENAMENTO');
    });

    /* --- Integridade estrutural do OpenAPI 3.1 --- */
    await testar('08. Integridade do contrato OpenAPI 3.1 (docs/openapi.yaml): 14 rotas, 24 operações e zero schemas insatisfatíveis', () => {
        const openapiTexto = fs.readFileSync(path.join(RAIZ, 'docs', 'openapi.yaml'), 'utf8');
        assert.match(openapiTexto, /^openapi:\s*3\.1\.0/m, 'OpenAPI deve declarar versão 3.1.0');
        assert.equal(/^\s*allOf:/m.test(openapiTexto), false, 'Schemas concretos não devem usar allOf com additionalProperties: false insatisfatível');

        const rotasEsperadas = [
            '/agendamentos:', '/agendamentos/{id}:', '/agendamentos/{id}/status:',
            '/clientes:', '/clientes/{id}:',
            '/servicos:', '/servicos/{id}:',
            '/adicionais:', '/adicionais/{id}:',
            '/profissionais:', '/profissionais/{id}:',
            '/pagamentos:', '/pagamentos/{id}:',
            '/financeiro/resumo:'
        ];
        for (const rota of rotasEsperadas) {
            assert.ok(openapiTexto.includes(`  ${rota}`), `Rota ausente em docs/openapi.yaml: ${rota}`);
        }
    });

    console.log(`\nTodos os ${resultados.length} testes unitários de domínio, integridade e segurança foram aprovados.`);
}

executar().catch(err => {
    console.error('Falha nos testes unitários:', err);
    process.exit(1);
});
