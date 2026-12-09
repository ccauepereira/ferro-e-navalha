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
    return vm.runInContext('({ AdaptadorApiHttp, AdaptadorApiLocal, FachadaBarbearia, ErroAplicacao })', contexto);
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

        // Cenários simulados de falha controlados por rota/query
        if (url.searchParams.get('simular') === 'timeout') {
            setTimeout(() => responderJson(200, []), 300);
            return;
        }
        if (url.searchParams.get('simular') === 'html502') {
            res.writeHead(502, { 'Content-Type': 'text/html' });
            res.end('<html><body>502 Bad Gateway</body></html>');
            return;
        }
        if (url.searchParams.get('simular') === 'conflito') {
            responderJson(409, { codigo: 'CONFLITO_HORARIO', mensagem: 'Horário já ocupado no servidor.', detalhes: [{ campo: 'horario', mensagem: 'Ocupado' }] });
            return;
        }

        const rota = url.pathname.replace(/^\/api/, '');

        if (req.method === 'GET' && rota === '/agendamentos') return responderJson(200, banco.agendamentos);
        if (req.method === 'GET' && rota.startsWith('/agendamentos/')) {
            const id = rota.split('/')[2];
            const item = banco.agendamentos.find(a => a.id === id);
            return item ? responderJson(200, item) : responderJson(404, { codigo: 'NAO_ENCONTRADO', mensagem: 'Não encontrado' });
        }
        if (req.method === 'POST' && rota === '/agendamentos') {
            const novo = {
                ...corpo,
                id: `agd-srv-${contadorIds++}`,
                servicoNome: 'Corte Social',
                profissionalNome: corpo.profissionalId ? 'Rafael Lima' : null,
                adicionaisNomes: corpo.adicionaisIds.length ? ['Sobrancelha na Navalha'] : [],
                duracaoMinutos: 40,
                valorCentavos: 6500, // Calculado autoritativamente no servidor
                status: 'AGENDADO',
                criadoEm: Date.now(),
                atualizadoEm: Date.now()
            };
            banco.agendamentos.push(novo);
            return responderJson(201, novo);
        }
        if (req.method === 'PATCH' && /^\/agendamentos\/[^/]+\/status$/.test(rota)) {
            const id = rota.split('/')[2];
            const item = banco.agendamentos.find(a => a.id === id);
            if (!item) return responderJson(404, { codigo: 'NAO_ENCONTRADO', mensagem: 'Não encontrado' });
            item.status = corpo.status;
            return responderJson(200, item);
        }
        if (req.method === 'DELETE' && rota.startsWith('/agendamentos/')) {
            const id = rota.split('/')[2];
            banco.agendamentos = banco.agendamentos.filter(a => a.id !== id);
            res.writeHead(204);
            return res.end();
        }

        if (req.method === 'GET' && rota === '/clientes') return responderJson(200, banco.clientes);
        if (req.method === 'POST' && rota === '/clientes') {
            const novo = { ...corpo, id: `cli-srv-${contadorIds++}`, criadoEm: Date.now() };
            banco.clientes.push(novo);
            return responderJson(201, novo);
        }

        if (req.method === 'GET' && rota === '/servicos') return responderJson(200, banco.servicos);
        if (req.method === 'GET' && rota === '/adicionais') return responderJson(200, banco.adicionais);
        if (req.method === 'GET' && rota === '/profissionais') return responderJson(200, banco.profissionais);

        if (req.method === 'GET' && rota === '/pagamentos') return responderJson(200, banco.pagamentos);
        if (req.method === 'POST' && rota === '/pagamentos') {
            const ag = banco.agendamentos.find(a => a.id === corpo.agendamentoId);
            const pag = { id: `pag-srv-${contadorIds++}`, agendamentoId: corpo.agendamentoId, formaPagamento: corpo.formaPagamento, valorCentavos: ag.valorCentavos, registradoEm: new Date().toISOString() };
            banco.pagamentos.push(pag);
            return responderJson(201, pag);
        }
        if (req.method === 'DELETE' && rota.startsWith('/pagamentos/')) {
            const id = rota.split('/')[2];
            banco.pagamentos = banco.pagamentos.filter(p => p.id !== id);
            res.writeHead(204);
            return res.end();
        }

        if (req.method === 'GET' && rota === '/financeiro/resumo') {
            return responderJson(200, {
                previstoCentavos: 0,
                recebidoCentavos: banco.pagamentos.reduce((s, p) => s + p.valorCentavos, 0),
                pendenteCentavos: 0,
                ticketMedioCentavos: banco.pagamentos.length ? 6500 : 0,
                quantidadePagamentos: banco.pagamentos.length
            });
        }

        responderJson(404, { codigo: 'NAO_ENCONTRADO', mensagem: 'Rota não mapeada no mock.' });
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
    const { AdaptadorApiHttp, FachadaBarbearia } = ctx;

    try {
        const apiHttp = new AdaptadorApiHttp(baseUrl, 5000);
        const fachada = new FachadaBarbearia(apiHttp);

        // 1. Carga inicial via HTTP
        await fachada.carregarTudo();
        assert.equal(fachada.obterEstado().servicos.length, 1);
        console.log('[PASSOU] 01. AdaptadorApiHttp carrega todos os recursos via GET /api/*');

        // 2. Fluxo completo: salvarAgendamento com salvarNovoCliente usa o ID gerado pelo backend e envia DTOs limpos
        const data = dataFuturaISO(3);
        await fachada.salvarAgendamento({
            clienteId: null, clienteNome: 'Mariana Souza', telefone: '(85) 99123-4567',
            salvarNovoCliente: true, servicoId: 'SOCIAL', categoriaProfissional: 'SENIOR',
            profissionalId: 'pro-srv-1', adicionaisIds: ['SOBRANCELHA'], quantidade: 1,
            prioridade: 3, modalidade: 'BARBEARIA', data, horario: '10:00', observacoes: ''
        });

        const reqCliente = requisicoesRecebidas.find(r => r.metodo === 'POST' && r.path === '/api/clientes');
        assert.ok(reqCliente, 'POST /api/clientes deve ter sido chamado');
        assert.equal('id' in reqCliente.corpo, false, 'POST /api/clientes não deve enviar id gerado no cliente');

        const reqAgendamento = requisicoesRecebidas.find(r => r.metodo === 'POST' && r.path === '/api/agendamentos');
        assert.ok(reqAgendamento, 'POST /api/agendamentos deve ter sido chamado');
        assert.equal(reqAgendamento.corpo.clienteId, 'cli-srv-1', 'Agendamento deve usar o clienteId retornado pelo backend');
        assert.equal('valorCentavos' in reqAgendamento.corpo, false, 'POST /api/agendamentos não deve enviar valorCentavos');
        assert.equal('duracaoMinutos' in reqAgendamento.corpo, false, 'POST /api/agendamentos não deve enviar duracaoMinutos');
        assert.equal('id' in reqAgendamento.corpo, false, 'POST /api/agendamentos não deve enviar id');
        console.log('[PASSOU] 02. POST /api/clientes e POST /api/agendamentos respeitam DTOs autoritativos e IDs do servidor');

        // 3. GET por ID, PATCH status, POST pagamento (DTO sem valorCentavos), GET resumo e DELETE 204
        const agId = fachada.obterEstado().agendamentos[0].id;
        const encontrado = await fachada.buscarAgendamento(agId);
        assert.equal(encontrado.id, agId);

        await fachada.alterarStatusAgendamento(agId, 'ATENDIDO');
        await fachada.registrarPagamento(agId, 'PIX');

        const reqPag = requisicoesRecebidas.find(r => r.metodo === 'POST' && r.path === '/api/pagamentos');
        assert.deepEqual(Object.keys(reqPag.corpo).sort(), ['agendamentoId', 'formaPagamento']);

        const resumo = await fachada.obterResumoFinanceiro({ dataInicio: data, dataFim: data });
        assert.equal(resumo.recebidoCentavos, 6500);

        const pagId = fachada.obterEstado().pagamentos[0].id;
        await fachada.removerPagamento(pagId);
        await fachada.excluirAgendamento(agId);
        assert.equal(fachada.obterEstado().agendamentos.length, 0);
        console.log('[PASSOU] 03. GET /{id}, PATCH /status, POST /pagamentos (sem valor), GET /financeiro/resumo e DELETE 204 funcionam via HTTP');

        // 4. Tratamento de erros HTTP (404, 409 JSON estruturado, 502 HTML não-JSON)
        await assert.rejects(() => apiHttp.buscarAgendamento('inexistente'), err => err.codigo === 'NAO_ENCONTRADO' && err.statusHttp === 404);
        await assert.rejects(() => apiHttp.listarAgendamentos({ simular: 'conflito' }), err => err.codigo === 'CONFLITO_HORARIO' && err.statusHttp === 409 && err.detalhes.length === 1);
        await assert.rejects(() => apiHttp.listarAgendamentos({ simular: 'html502' }), err => err.codigo === 'ERRO_HTTP' && err.statusHttp === 502);
        console.log('[PASSOU] 04. Erros HTTP 404, 409 estruturado e 502 HTML não-JSON são tratados corretamente');

        // 5. Timeout HTTP (504)
        const apiCurto = new AdaptadorApiHttp(baseUrl, 50);
        await assert.rejects(() => apiCurto.listarAgendamentos({ simular: 'timeout' }), err => err.codigo === 'TIMEOUT' && err.statusHttp === 504);
        console.log('[PASSOU] 05. Timeout de requisição retorna ErroAplicacao(TIMEOUT, 504)');

        // 6. Erro de rede (porta inativa -> 503) e AUSÊNCIA DE FALLBACK SILENCIOSO para localStorage
        const apiOffline = new AdaptadorApiHttp('http://127.0.0.1:1/api', 1500);
        await assert.rejects(() => apiOffline.listarAgendamentos(), err => err.codigo === 'REDE' && err.statusHttp === 503);
        assert.equal(chamadasStorage, 0, 'AdaptadorApiHttp jamais deve acionar localStorage em caso de falha HTTP');
        console.log('[PASSOU] 06. Falha de rede retorna 503 REDE com zero fallback silencioso para localStorage');

        console.log('\nTodos os 6 testes de contrato HTTP real foram aprovados.');
    } finally {
        servidor.close();
    }
}

executar().catch(err => {
    console.error('Falha nos testes de contrato HTTP:', err);
    process.exit(1);
});
