import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const RAIZ = path.resolve(__dirname, '..');

function carregarCamadaApi(fetchImpl, storageSpy) {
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
        fetch: fetchImpl,
        localStorage: storageSpy,
        globalThis: null
    });
    contexto.globalThis = contexto;

    for (const arq of ['configuracao.js', 'utilitarios.js', 'calculos.js', 'validacao.js', 'fabricas.js', 'api.js', 'servicos.js']) {
        const codigo = fs.readFileSync(path.join(RAIZ, 'src', 'js', arq), 'utf8');
        vm.runInContext(codigo, contexto, { filename: arq });
    }
    return vm.runInContext('({ CONFIGURACAO, AdaptadorApiHttp, AdaptadorApiLocal, FachadaBarbearia, ErroAplicacao })', contexto);
}

function criarServidorApiSimulado() {
    const requisicoesRecebidas = [];
    const banco = {
        clientes: [],
        servicos: [{ id: 'SOCIAL', nome: 'Corte Social', categoria: 'Corte', precoCentavos: 4000, duracaoMinutos: 30, ativo: true }],
        adicionais: [{ id: 'SOBRANCELHA', nome: 'Sobrancelha na Navalha', precoCentavos: 1500, duracaoMinutos: 10, ativo: true }],
        profissionais: [{ id: 'pro-srv-1', nome: 'Rafael Lima', especialidade: 'Corte', categoria: 'SENIOR', disponibilidade: 'Seg–Sáb', ativo: true }],
        agendamentos: [],
        pagamentos: []
    };
    let contadorIds = 1;

    function lerCorpo(req) {
        return new Promise(resolve => {
            const chunks = [];
            req.on('data', c => chunks.push(c));
            req.on('end', () => {
                const raw = Buffer.concat(chunks).toString('utf8');
                resolve(raw ? JSON.parse(raw) : null);
            });
        });
    }

    const servidor = http.createServer(async (req, res) => {
        const url = new URL(req.url, 'http://127.0.0.1');
        const corpo = await lerCorpo(req);
        requisicoesRecebidas.push({ metodo: req.method, path: url.pathname, query: Object.fromEntries(url.searchParams), corpo });

        const responderJson = (status, dados) => {
            res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
            res.end(dados === null ? '' : JSON.stringify(dados));
        };

        // Cenários simulados de falha controlados por query
        if (url.searchParams.get('simular') === 'timeout') {
            setTimeout(() => responderJson(200, []), 300);
            return;
        }
        if (url.searchParams.get('simular') === 'html502') {
            res.writeHead(502, { 'Content-Type': 'text/html' });
            res.end('<html><body>502 Bad Gateway</body></html>');
            return;
        }
        if (url.searchParams.get('simular') === 'okInvalido') {
            res.writeHead(200, { 'Content-Type': 'text/plain' });
            res.end('NAO-E-JSON');
            return;
        }
        if (url.searchParams.get('simular') === 'conflito') {
            responderJson(409, { codigo: 'CONFLITO_HORARIO', mensagem: 'Horário já ocupado no servidor.', detalhes: [{ campo: 'horario', mensagem: 'Ocupado' }] });
            return;
        }
        if (url.searchParams.get('simular') === 'validacao400') {
            responderJson(400, { codigo: 'VALIDACAO', mensagem: 'Campo inválido.', detalhes: [{ campo: 'nome', mensagem: 'Obrigatório' }] });
            return;
        }

        const rota = url.pathname.replace(/^\/api/, '');

        // Agendamentos (6 operações)
        if (req.method === 'GET' && rota === '/agendamentos') return responderJson(200, banco.agendamentos);
        if (req.method === 'GET' && /^\/agendamentos\/[^/]+$/.test(rota)) {
            const id = rota.split('/')[2];
            const item = banco.agendamentos.find(a => a.id === id);
            return item ? responderJson(200, item) : responderJson(404, { codigo: 'NAO_ENCONTRADO', mensagem: 'Não encontrado', detalhes: [] });
        }
        if (req.method === 'POST' && rota === '/agendamentos') {
            const novo = {
                ...corpo,
                id: `agd-srv-${contadorIds++}`,
                servicoNome: banco.servicos.find(s => s.id === corpo.servicoId)?.nome || 'Corte Social',
                profissionalNome: corpo.profissionalId ? (banco.profissionais.find(p => p.id === corpo.profissionalId)?.nome || null) : null,
                adicionaisNomes: (corpo.adicionaisIds || []).map(id => banco.adicionais.find(a => a.id === id)?.nome).filter(Boolean),
                duracaoMinutos: 40,
                valorCentavos: 6500, // Calculado autoritativamente no servidor
                status: 'AGENDADO',
                criadoEm: Date.now(),
                atualizadoEm: Date.now()
            };
            banco.agendamentos.push(novo);
            return responderJson(201, novo);
        }
        if (req.method === 'PUT' && /^\/agendamentos\/[^/]+$/.test(rota)) {
            const id = rota.split('/')[2];
            const idx = banco.agendamentos.findIndex(a => a.id === id);
            if (idx < 0) return responderJson(404, { codigo: 'NAO_ENCONTRADO', mensagem: 'Não encontrado', detalhes: [] });
            const atualizado = { ...banco.agendamentos[idx], ...corpo, id, atualizadoEm: Date.now() };
            banco.agendamentos[idx] = atualizado;
            return responderJson(200, atualizado);
        }
        if (req.method === 'PATCH' && /^\/agendamentos\/[^/]+\/status$/.test(rota)) {
            const id = rota.split('/')[2];
            const item = banco.agendamentos.find(a => a.id === id);
            if (!item) return responderJson(404, { codigo: 'NAO_ENCONTRADO', mensagem: 'Não encontrado', detalhes: [] });
            item.status = corpo.status;
            item.atualizadoEm = Date.now();
            return responderJson(200, item);
        }
        if (req.method === 'DELETE' && /^\/agendamentos\/[^/]+$/.test(rota)) {
            const id = rota.split('/')[2];
            const idx = banco.agendamentos.findIndex(a => a.id === id);
            if (idx < 0) return responderJson(404, { codigo: 'NAO_ENCONTRADO', mensagem: 'Não encontrado', detalhes: [] });
            banco.agendamentos.splice(idx, 1);
            res.writeHead(204);
            return res.end();
        }

        // Clientes (4 operações)
        if (req.method === 'GET' && rota === '/clientes') return responderJson(200, banco.clientes);
        if (req.method === 'POST' && rota === '/clientes') {
            const novo = { ...corpo, id: `cli-srv-${contadorIds++}`, criadoEm: Date.now() };
            banco.clientes.push(novo);
            return responderJson(201, novo);
        }
        if (req.method === 'PUT' && /^\/clientes\/[^/]+$/.test(rota)) {
            const id = rota.split('/')[2];
            const idx = banco.clientes.findIndex(c => c.id === id);
            if (idx < 0) return responderJson(404, { codigo: 'NAO_ENCONTRADO', mensagem: 'Não encontrado', detalhes: [] });
            banco.clientes[idx] = { ...banco.clientes[idx], ...corpo, id };
            return responderJson(200, banco.clientes[idx]);
        }
        if (req.method === 'DELETE' && /^\/clientes\/[^/]+$/.test(rota)) {
            const id = rota.split('/')[2];
            const idx = banco.clientes.findIndex(c => c.id === id);
            if (idx < 0) return responderJson(404, { codigo: 'NAO_ENCONTRADO', mensagem: 'Não encontrado', detalhes: [] });
            banco.clientes.splice(idx, 1);
            res.writeHead(204);
            return res.end();
        }

        // Serviços (3 operações)
        if (req.method === 'GET' && rota === '/servicos') return responderJson(200, banco.servicos);
        if (req.method === 'POST' && rota === '/servicos') {
            const novo = { ...corpo, id: `srv-srv-${contadorIds++}`, ativo: true };
            banco.servicos.push(novo);
            return responderJson(201, novo);
        }
        if (req.method === 'PUT' && /^\/servicos\/[^/]+$/.test(rota)) {
            const id = rota.split('/')[2];
            const idx = banco.servicos.findIndex(s => s.id === id);
            if (idx < 0) return responderJson(404, { codigo: 'NAO_ENCONTRADO', mensagem: 'Não encontrado', detalhes: [] });
            banco.servicos[idx] = { ...corpo, id };
            return responderJson(200, banco.servicos[idx]);
        }

        // Adicionais (3 operações)
        if (req.method === 'GET' && rota === '/adicionais') return responderJson(200, banco.adicionais);
        if (req.method === 'POST' && rota === '/adicionais') {
            const novo = { ...corpo, id: `add-srv-${contadorIds++}`, ativo: true };
            banco.adicionais.push(novo);
            return responderJson(201, novo);
        }
        if (req.method === 'PUT' && /^\/adicionais\/[^/]+$/.test(rota)) {
            const id = rota.split('/')[2];
            const idx = banco.adicionais.findIndex(a => a.id === id);
            if (idx < 0) return responderJson(404, { codigo: 'NAO_ENCONTRADO', mensagem: 'Não encontrado', detalhes: [] });
            banco.adicionais[idx] = { ...corpo, id };
            return responderJson(200, banco.adicionais[idx]);
        }

        // Profissionais (4 operações)
        if (req.method === 'GET' && rota === '/profissionais') return responderJson(200, banco.profissionais);
        if (req.method === 'POST' && rota === '/profissionais') {
            const novo = { ...corpo, id: `pro-srv-${contadorIds++}`, ativo: true };
            banco.profissionais.push(novo);
            return responderJson(201, novo);
        }
        if (req.method === 'PUT' && /^\/profissionais\/[^/]+$/.test(rota)) {
            const id = rota.split('/')[2];
            const idx = banco.profissionais.findIndex(p => p.id === id);
            if (idx < 0) return responderJson(404, { codigo: 'NAO_ENCONTRADO', mensagem: 'Não encontrado', detalhes: [] });
            banco.profissionais[idx] = { ...corpo, id };
            return responderJson(200, banco.profissionais[idx]);
        }
        if (req.method === 'DELETE' && /^\/profissionais\/[^/]+$/.test(rota)) {
            const id = rota.split('/')[2];
            const idx = banco.profissionais.findIndex(p => p.id === id);
            if (idx < 0) return responderJson(404, { codigo: 'NAO_ENCONTRADO', mensagem: 'Não encontrado', detalhes: [] });
            banco.profissionais.splice(idx, 1);
            res.writeHead(204);
            return res.end();
        }

        // Pagamentos (3 operações)
        if (req.method === 'GET' && rota === '/pagamentos') return responderJson(200, banco.pagamentos);
        if (req.method === 'POST' && rota === '/pagamentos') {
            const ag = banco.agendamentos.find(a => a.id === corpo.agendamentoId);
            if (!ag) return responderJson(404, { codigo: 'NAO_ENCONTRADO', mensagem: 'Não encontrado', detalhes: [] });
            const pag = { id: `pag-srv-${contadorIds++}`, agendamentoId: corpo.agendamentoId, formaPagamento: corpo.formaPagamento, valorCentavos: ag.valorCentavos, registradoEm: new Date().toISOString() };
            banco.pagamentos.push(pag);
            return responderJson(201, pag);
        }
        if (req.method === 'DELETE' && /^\/pagamentos\/[^/]+$/.test(rota)) {
            const id = rota.split('/')[2];
            const idx = banco.pagamentos.findIndex(p => p.id === id);
            if (idx < 0) return responderJson(404, { codigo: 'NAO_ENCONTRADO', mensagem: 'Não encontrado', detalhes: [] });
            banco.pagamentos.splice(idx, 1);
            res.writeHead(204);
            return res.end();
        }

        // Financeiro (1 operação)
        if (req.method === 'GET' && rota === '/financeiro/resumo') {
            return responderJson(200, {
                previstoCentavos: 0,
                recebidoCentavos: banco.pagamentos.reduce((s, p) => s + p.valorCentavos, 0),
                pendenteCentavos: 0,
                ticketMedioCentavos: banco.pagamentos.length ? 6500 : 0,
                quantidadePagamentos: banco.pagamentos.length
            });
        }

        responderJson(404, { codigo: 'NAO_ENCONTRADO', mensagem: 'Rota não mapeada no mock.', detalhes: [] });
    });

    return new Promise(resolve => {
        servidor.listen(0, '127.0.0.1', () => {
            const { port } = servidor.address();
            resolve({ servidor, baseUrl: `http://127.0.0.1:${port}/api`, requisicoesRecebidas });
        });
    });
}

function dataFuturaISO(dias = 2) {
    const d = new Date();
    d.setDate(d.getDate() + dias);
    return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
}

async function executar() {
    let chamadasStorage = 0;
    const storageSpy = {
        getItem() { chamadasStorage++; return null; },
        setItem() { chamadasStorage++; }
    };

    const { servidor, baseUrl, requisicoesRecebidas } = await criarServidorApiSimulado();
    const ctx = carregarCamadaApi(globalThis.fetch, storageSpy);
    const { CONFIGURACAO, AdaptadorApiHttp, AdaptadorApiLocal, FachadaBarbearia } = ctx;

    try {
        const apiHttp = new AdaptadorApiHttp(baseUrl, 5000);
        const fachada = new FachadaBarbearia(apiHttp);

        // 0. Paridade de interface entre AdaptadorApiLocal e AdaptadorApiHttp (exatamente os mesmos 24 métodos)
        const metodosLocal = Object.getOwnPropertyNames(AdaptadorApiLocal.prototype).filter(m => m !== 'constructor').sort();
        const metodosHttp = Object.getOwnPropertyNames(AdaptadorApiHttp.prototype).filter(m => m !== 'constructor' && m !== 'requisitar').sort();
        assert.deepEqual(metodosHttp, metodosLocal, 'AdaptadorApiHttp e AdaptadorApiLocal devem expor os mesmos métodos');
        assert.equal(metodosHttp.length, 24, 'Contrato oficial possui exatamente 24 métodos assíncronos');
        console.log('[PASSOU] 01. Paridade estrita de interface: AdaptadorApiLocal e AdaptadorApiHttp expõem os mesmos 24 métodos');

        // 1. Carga inicial via HTTP
        await fachada.carregarTudo();
        assert.equal(fachada.obterEstado().servicos.length, 1);
        console.log('[PASSOU] 02. AdaptadorApiHttp carrega todos os recursos via GET /api/*');

        // 2. Fluxo completo: salvarAgendamento com salvarNovoCliente usa ID do servidor, retorna entidade do servidor e envia DTOs limpos
        const data = dataFuturaISO(3);
        const agCriado = await fachada.salvarAgendamento({
            clienteId: null, clienteNome: 'Mariana Souza', telefone: '(85) 99123-4567',
            salvarNovoCliente: true, servicoId: 'SOCIAL', categoriaProfissional: 'SENIOR',
            profissionalId: 'pro-srv-1', adicionaisIds: ['SOBRANCELHA', 'SOBRANCELHA'], quantidade: 1,
            prioridade: 3, modalidade: 'BARBEARIA', data, horario: '10:00', observacoes: ''
        });
        assert.equal(agCriado.id, 'agd-srv-2', 'salvarAgendamento deve retornar o ID autoritativo devolvido pelo servidor');
        assert.equal(agCriado.valorCentavos, 6500);

        const reqCliente = requisicoesRecebidas.find(r => r.metodo === 'POST' && r.path === '/api/clientes');
        assert.ok(reqCliente, 'POST /api/clientes deve ter sido chamado');
        assert.equal('id' in reqCliente.corpo, false, 'POST /api/clientes não deve enviar id gerado no cliente');

        const reqAgendamento = requisicoesRecebidas.find(r => r.metodo === 'POST' && r.path === '/api/agendamentos');
        assert.ok(reqAgendamento, 'POST /api/agendamentos deve ter sido chamado');
        assert.equal(reqAgendamento.corpo.clienteId, 'cli-srv-1', 'Agendamento deve usar o clienteId retornado pelo backend');
        assert.deepEqual(reqAgendamento.corpo.adicionaisIds, ['SOBRANCELHA'], 'adicionaisIds deve ser deduplicado no DTO (uniqueItems)');
        assert.equal('valorCentavos' in reqAgendamento.corpo, false, 'POST /api/agendamentos não deve enviar valorCentavos');
        assert.equal('duracaoMinutos' in reqAgendamento.corpo, false, 'POST /api/agendamentos não deve enviar duracaoMinutos');
        assert.equal('id' in reqAgendamento.corpo, false, 'POST /api/agendamentos não deve enviar id');

        // PUT /api/agendamentos/{id}
        const agAtualizado = await fachada.salvarAgendamento({
            clienteId: 'cli-srv-1', clienteNome: 'Mariana Souza', telefone: '(85) 99123-4567',
            salvarNovoCliente: false, servicoId: 'SOCIAL', categoriaProfissional: 'SENIOR',
            profissionalId: 'pro-srv-1', adicionaisIds: ['SOBRANCELHA'], quantidade: 1,
            prioridade: 4, modalidade: 'BARBEARIA', data, horario: '11:00', observacoes: 'Alterado'
        }, agCriado.id);
        assert.equal(agAtualizado.horario, '11:00');
        console.log('[PASSOU] 03. POST/PUT /api/agendamentos e POST /api/clientes respeitam DTOs autoritativos e retornam IDs do servidor');

        // 3. CRUD completo via HTTP para Clientes (PUT/DELETE), Serviços (POST/PUT), Adicionais (POST/PUT) e Profissionais (POST/PUT/DELETE)
        const cliAtualizado = await fachada.salvarCliente({ nome: 'Mariana S.', telefone: '(85) 99123-4567', email: 'm@ex.com', observacoes: '' }, 'cli-srv-1');
        assert.equal(cliAtualizado.nome, 'Mariana S.');

        const srvCriado = await fachada.salvarServico({ nome: 'Corte Infantil', categoria: 'Corte', precoCentavos: 3500, duracaoMinutos: 25 });
        assert.match(srvCriado.id, /^srv-srv-/);
        const reqPostSrv = requisicoesRecebidas.find(r => r.metodo === 'POST' && r.path === '/api/servicos');
        assert.equal('ativo' in reqPostSrv.corpo, false, 'POST /servicos não deve enviar ativo');
        await fachada.alternarAtivoServico(srvCriado.id);
        const reqPutSrv = requisicoesRecebidas.find(r => r.metodo === 'PUT' && r.path === `/api/servicos/${srvCriado.id}`);
        assert.equal(reqPutSrv.corpo.ativo, false, 'PUT /servicos/{id} deve enviar ativo booleano');

        const addCriado = await fachada.salvarAdicional({ nome: 'Óleo Barba', precoCentavos: 1200, duracaoMinutos: 5 });
        assert.match(addCriado.id, /^add-srv-/);
        await fachada.alternarAtivoAdicional(addCriado.id);

        const proCriado = await fachada.salvarProfissional({ nome: 'Diego Santos', especialidade: 'Barba', categoria: 'MASTER', disponibilidade: 'Seg–Sáb' });
        assert.match(proCriado.id, /^pro-srv-/);
        await fachada.alternarAtivoProfissional(proCriado.id);
        await fachada.excluirProfissional(proCriado.id);
        console.log('[PASSOU] 04. CRUD HTTP completo validado para Clientes, Serviços, Adicionais e Profissionais (POST/PUT/DELETE)');

        // 4. GET por ID, PATCH status, POST pagamento (sem valorCentavos), GET resumo e DELETE 204
        const encontrado = await fachada.buscarAgendamento(agCriado.id);
        assert.equal(encontrado.id, agCriado.id);

        await fachada.alterarStatusAgendamento(agCriado.id, 'ATENDIDO');
        const pagCriado = await fachada.registrarPagamento(agCriado.id, 'PIX');
        assert.match(pagCriado.id, /^pag-srv-/);

        const reqPag = requisicoesRecebidas.find(r => r.metodo === 'POST' && r.path === '/api/pagamentos');
        assert.deepEqual(Object.keys(reqPag.corpo).sort(), ['agendamentoId', 'formaPagamento']);

        const resumo = await fachada.obterResumoFinanceiro({ dataInicio: data, dataFim: data });
        assert.equal(resumo.recebidoCentavos, 6500);

        await fachada.removerPagamento(pagCriado.id);
        await fachada.excluirAgendamento(agCriado.id);
        await fachada.excluirCliente('cli-srv-1');
        assert.equal(fachada.obterEstado().agendamentos.length, 0);
        assert.equal(fachada.obterEstado().clientes.length, 0);
        console.log('[PASSOU] 05. GET /{id}, PATCH /status, POST /pagamentos (sem valor), GET /financeiro/resumo e DELETE 204 funcionam via HTTP');

        // 5. Tratamento de erros HTTP (400, 404, 409 JSON estruturado, 502 HTML não-JSON e 200 não-JSON)
        await assert.rejects(() => apiHttp.listarAgendamentos({ simular: 'validacao400' }), err => err.codigo === 'VALIDACAO' && err.statusHttp === 400 && err.detalhes.length === 1);
        await assert.rejects(() => apiHttp.buscarAgendamento('inexistente'), err => err.codigo === 'NAO_ENCONTRADO' && err.statusHttp === 404);
        await assert.rejects(() => apiHttp.listarAgendamentos({ simular: 'conflito' }), err => err.codigo === 'CONFLITO_HORARIO' && err.statusHttp === 409 && err.detalhes.length === 1);
        await assert.rejects(() => apiHttp.listarAgendamentos({ simular: 'html502' }), err => err.codigo === 'ERRO_HTTP' && err.statusHttp === 502);
        await assert.rejects(() => apiHttp.listarAgendamentos({ simular: 'okInvalido' }), err => err.codigo === 'RESPOSTA_INVALIDA' && err.statusHttp === 200);
        console.log('[PASSOU] 06. Erros HTTP 400, 404, 409 estruturado, 502 HTML não-JSON e 200 malformado são tratados corretamente');

        // 6. Timeout HTTP (504)
        const apiCurto = new AdaptadorApiHttp(baseUrl, 50);
        await assert.rejects(() => apiCurto.listarAgendamentos({ simular: 'timeout' }), err => err.codigo === 'TIMEOUT' && err.statusHttp === 504);
        console.log('[PASSOU] 07. Timeout de requisição retorna ErroAplicacao(TIMEOUT, 504)');

        // 7. Erro de rede (porta inativa -> 503) e AUSÊNCIA DE FALLBACK SILENCIOSO para localStorage
        const apiOffline = new AdaptadorApiHttp('http://127.0.0.1:1/api', 1500);
        await assert.rejects(() => apiOffline.listarAgendamentos(), err => err.codigo === 'REDE' && err.statusHttp === 503);
        assert.equal(chamadasStorage, 0, 'AdaptadorApiHttp jamais deve acionar localStorage em caso de falha HTTP');
        console.log('[PASSOU] 08. Falha de rede retorna 503 REDE com zero fallback silencioso para localStorage');

        // 8. Paridade de comportamento de filtros ativo vazio/null/boolean em AdaptadorApiLocal
        const mapaLocal = new Map();
        const apiLocal = new AdaptadorApiLocal({
            getItem: k => mapaLocal.has(k) ? mapaLocal.get(k) : null,
            setItem: (k, v) => mapaLocal.set(k, String(v))
        }, CONFIGURACAO.chavesArmazenamento);
        assert.equal((await apiLocal.listarServicos({ ativo: '' })).length, 6);
        assert.equal((await apiLocal.listarServicos({ ativo: null })).length, 6);
        assert.equal((await apiLocal.listarServicos({ ativo: 'false' })).length, 0);
        await assert.rejects(() => apiLocal.buscarAgendamento('nao-existe'), err => err.codigo === 'NAO_ENCONTRADO' && err.statusHttp === 404);
        console.log('[PASSOU] 09. Paridade comportamental de filtros e 404 verificada em AdaptadorApiLocal');

        console.log('\nTodos os 9 testes de contrato HTTP real e paridade foram aprovados.');
    } finally {
        servidor.close();
    }
}

executar().catch(err => {
    console.error('Falha nos testes de contrato HTTP:', err);
    process.exit(1);
});
