import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const RAIZ_REPO = path.resolve(__dirname, '..');
const PASTA_DIST = path.join(RAIZ_REPO, 'dist');
const PASTA_CAPTURAS = path.join(__dirname, 'capturas');

function carregarPlaywright() {
    const require = createRequire(import.meta.url);
    const candidatos = [
        process.env.PLAYWRIGHT_PATH,
        'playwright',
        path.resolve(RAIZ_REPO, 'node_modules/playwright')
    ].filter(Boolean);

    for (const candidato of candidatos) {
        try {
            return require(candidato);
        } catch {
            // tenta próximo caminho
        }
    }
    throw new Error(
        'Playwright não encontrado. Instale com "npm install -D playwright" ou defina PLAYWRIGHT_PATH.'
    );
}

function iniciarServidorEstatico(diretorio) {
    return new Promise(resolve => {
        const servidor = http.createServer((req, res) => {
            const urlLimpa = (req.url || '/').split('?')[0];
            const caminhoRelativo = urlLimpa === '/' ? 'index.html' : urlLimpa.replace(/^\/+/, '');
            const caminhoCompleto = path.resolve(diretorio, caminhoRelativo);

            if (!caminhoCompleto.startsWith(diretorio) || !fs.existsSync(caminhoCompleto)) {
                res.writeHead(404);
                res.end('Não encontrado');
                return;
            }

            const ext = path.extname(caminhoCompleto).toLowerCase();
            const tipos = {
                '.html': 'text/html; charset=utf-8',
                '.css': 'text/css; charset=utf-8',
                '.js': 'application/javascript; charset=utf-8'
            };
            res.writeHead(200, { 'Content-Type': tipos[ext] || 'application/octet-stream' });
            if (['script.js', 'autocontido.html'].includes(path.basename(caminhoCompleto))) {
                // A suíte E2E de interface mantém seus próprios cenários isolados por contexto.
                // A integração real com o Spring é coberta por ApiHttpIntegrationTest.
                const artefato = fs.readFileSync(caminhoCompleto, 'utf8')
                    .replace("modoApi: 'http'", "modoApi: 'local'");
                res.end(artefato);
                return;
            }
            fs.createReadStream(caminhoCompleto).pipe(res);
        });

        servidor.listen(0, '127.0.0.1', () => {
            const { port } = servidor.address();
            resolve({ servidor, baseUrl: `http://127.0.0.1:${port}` });
        });
    });
}

function dataHojeISO() {
    const d = new Date();
    return [
        d.getFullYear(),
        String(d.getMonth() + 1).padStart(2, '0'),
        String(d.getDate()).padStart(2, '0')
    ].join('-');
}

function dataAmanhaISO() {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return [
        d.getFullYear(),
        String(d.getMonth() + 1).padStart(2, '0'),
        String(d.getDate()).padStart(2, '0')
    ].join('-');
}

async function executarSuite() {
    const { chromium } = carregarPlaywright();
    fs.mkdirSync(PASTA_CAPTURAS, { recursive: true });

    const { servidor, baseUrl } = await iniciarServidorEstatico(PASTA_DIST);
    const navegador = await chromium.launch({ headless: true });

    const resultados = [];
    const errosConsole = [];
    const errosPagina = [];

    async function testar(nome, fn) {
        const inicio = Date.now();
        try {
            await fn();
            const duracao = Date.now() - inicio;
            resultados.push({ nome, status: 'PASSOU', duracaoMs: duracao });
            console.log(`[PASSOU] ${nome} (${duracao}ms)`);
        } catch (erro) {
            const duracao = Date.now() - inicio;
            resultados.push({ nome, status: 'FALHOU', duracaoMs: duracao, erro: erro.message });
            console.error(`[FALHOU] ${nome}: ${erro.message}`);
            throw erro;
        }
    }

    try {
        const contexto = await navegador.newContext({
            viewport: { width: 1920, height: 1080 },
            acceptDownloads: true
        });
        const page = await contexto.newPage();

        page.on('console', msg => {
            if (msg.type() === 'error') {
                errosConsole.push(msg.text());
            }
        });
        page.on('pageerror', err => {
            errosPagina.push(err.message);
        });

        await page.goto(baseUrl, { waitUntil: 'networkidle' });

        /* 1. Sete rotas, rota ativa, título e rota inválida */
        await testar('01. Navegação nas 7 rotas SPA, título dinâmico e rota inválida', async () => {
            const rotasEsperadas = [
                ['inicio', 'Ferro & Navalha | Início'],
                ['agenda', 'Ferro & Navalha | Agenda'],
                ['agendar', 'Ferro & Navalha | Agendar'],
                ['clientes', 'Ferro & Navalha | Clientes'],
                ['servicos', 'Ferro & Navalha | Serviços'],
                ['equipe', 'Ferro & Navalha | Equipe'],
                ['financeiro', 'Ferro & Navalha | Financeiro']
            ];

            for (const [rota, tituloEsperado] of rotasEsperadas) {
                await page.click(`nav a[data-rota="${rota}"]`);
                await page.waitForFunction(r => location.hash === `#/${r}`, rota);
                await page.waitForFunction(titulo => document.title === titulo, tituloEsperado);
                const titulo = await page.title();
                assert.equal(titulo, tituloEsperado);

                const paginasVisiveis = await page.locator('[data-pagina]:not([hidden])').count();
                assert.equal(paginasVisiveis, 1, `Esperada apenas 1 página visível na rota ${rota}`);

                const ariaCurrent = await page.locator(`nav a[data-rota="${rota}"]`).getAttribute('aria-current');
                assert.equal(ariaCurrent, 'page');
            }

            await page.evaluate(() => { window.location.hash = '#/rota-invalida-xyz'; });
            await page.waitForFunction(() => location.hash === '#/inicio');
            const notif = await page.locator('#notificacao').textContent();
            assert.match(notif, /não encontrada/i);
        });

        /* 2. Voltar e avançar do navegador */
        await testar('02. Botões Voltar e Avançar do navegador', async () => {
            await page.click('nav a[data-rota="inicio"]');
            await page.click('nav a[data-rota="agenda"]');
            await page.click('nav a[data-rota="clientes"]');
            assert.equal(await page.evaluate(() => location.hash), '#/clientes');

            await page.goBack();
            await page.waitForFunction(() => location.hash === '#/agenda');
            assert.equal(await page.locator('[data-pagina="agenda"]').isVisible(), true);

            await page.goBack();
            await page.waitForFunction(() => location.hash === '#/inicio');
            assert.equal(await page.locator('[data-pagina="inicio"]').isVisible(), true);

            await page.goForward();
            await page.waitForFunction(() => location.hash === '#/agenda');
            assert.equal(await page.locator('[data-pagina="agenda"]').isVisible(), true);
        });

        /* 3. Validação de campos no formulário de agendamento */
        await testar('03. Validação de campos obrigatórios em Agendar', async () => {
            await page.click('nav a[data-rota="agendar"]');
            await page.fill('#nome', '');
            await page.click('#btn-adicionar');

            await page.waitForSelector('#mensagens:not([hidden])');
            const textoErro = await page.locator('#mensagens').textContent();
            assert.match(textoErro, /nome do cliente/i);
            assert.equal(await page.locator('#nome').getAttribute('aria-invalid'), 'true');
            assert.equal(await page.locator('#nome').evaluate(elemento => elemento.classList.contains('erro')), true);
        });

        /* 4. Cadastro, edição, busca e exclusão de clientes */
        await testar('04. Clientes: cadastro, edição, busca e exclusão com modal próprio', async () => {
            await page.click('nav a[data-rota="clientes"]');
            await page.fill('#cliente-nome', 'Lucas Andrade');
            await page.fill('#cliente-telefone', '(85) 99888-1122');
            await page.fill('#cliente-email', 'lucas@exemplo.com');
            await page.fill('#cliente-observacoes', 'Prefere tesoura na lateral');
            await page.click('#btn-salvar-cliente');

            await page.waitForFunction(() => document.querySelector('#lista-clientes').textContent.includes('Lucas Andrade'));

            // Editar cliente
            await page.locator('#lista-clientes button[data-acao="cliente-editar"]').first().click();
            await page.fill('#cliente-telefone', '(85) 99888-9999');
            await page.click('#btn-salvar-cliente');
            await page.waitForFunction(() => document.querySelector('#lista-clientes').textContent.includes('(85) 99888-9999'));

            // Cadastrar segundo cliente para testar busca e exclusão via modal
            await page.fill('#cliente-nome', 'Marcos Temporário');
            await page.fill('#cliente-telefone', '(85) 99111-0000');
            await page.click('#btn-salvar-cliente');
            await page.waitForFunction(() => document.querySelector('#lista-clientes').textContent.includes('Marcos Temporário'));

            await page.fill('#busca-cadastro', 'Marcos');
            assert.equal(await page.locator('#lista-clientes .linha-cadastro').count(), 1);
            await page.fill('#busca-cadastro', '');

            // Excluir via modal (cancelar primeiro, confirmar depois)
            await page.locator('#lista-clientes .linha-cadastro', { hasText: 'Marcos Temporário' })
                .locator('button[data-acao="cliente-excluir"]').click();
            await page.waitForSelector('#modal-confirmacao[open]');
            await page.click('#btn-cancelar-remocao');
            assert.equal(await page.locator('#lista-clientes .linha-cadastro').count(), 2);

            await page.locator('#lista-clientes .linha-cadastro', { hasText: 'Marcos Temporário' })
                .locator('button[data-acao="cliente-excluir"]').click();
            await page.waitForSelector('#modal-confirmacao[open]');
            await page.click('#btn-confirmar-remocao');
            await page.waitForFunction(() => !document.querySelector('#lista-clientes').textContent.includes('Marcos Temporário'));
        });

        /* 5. Cadastro, edição, ativação/desativação e exclusão de profissionais */
        await testar('05. Equipe: cadastro, edição, ativação/desativação e exclusão', async () => {
            await page.click('nav a[data-rota="equipe"]');
            await page.fill('#equipe-nome', 'Rafael Lima');
            await page.fill('#equipe-especialidade', 'Degradê e barba clássica');
            await page.selectOption('#equipe-categoria', 'SENIOR');
            await page.fill('#equipe-disponibilidade', 'Seg a Sáb · 09h às 21h');
            await page.click('#btn-salvar-equipe');

            await page.waitForFunction(() => document.querySelector('#lista-equipe').textContent.includes('Rafael Lima'));

            // Segundo profissional (Master)
            await page.fill('#equipe-nome', 'Diego Santos');
            await page.fill('#equipe-especialidade', 'Barba terapia e platinado');
            await page.selectOption('#equipe-categoria', 'MASTER');
            await page.click('#btn-salvar-equipe');
            await page.waitForFunction(() => document.querySelector('#lista-equipe').textContent.includes('Diego Santos'));

            // Desativar e reativar Diego
            const linhaDiego = page.locator('#lista-equipe .linha-cadastro', { hasText: 'Diego Santos' });
            await linhaDiego.locator('button[data-acao="equipe-alternar"]').click();
            await page.waitForFunction(() => document.querySelector('#lista-equipe').textContent.includes('Inativo'));
            await linhaDiego.locator('button[data-acao="equipe-alternar"]').click();
            await page.waitForFunction(() => !document.querySelector('#lista-equipe').textContent.includes('Inativo'));
        });

        /* 6. Serviços e adicionais: catálogo inicial, cadastro, edição e ativação/desativação */
        await testar('06. Serviços e adicionais: catálogo inicial, CRUD e ativação/desativação', async () => {
            await page.click('nav a[data-rota="servicos"]');
            const qtdInicialServicos = await page.locator('#lista-servicos tr').count();
            assert.equal(qtdInicialServicos, 6, 'Catálogo inicial deve preservar os 6 serviços');
            const qtdInicialExtras = await page.locator('#lista-extras .linha-cadastro').count();
            assert.equal(qtdInicialExtras, 6, 'Catálogo inicial deve preservar os 6 adicionais');

            // Novo serviço
            await page.fill('#servico-nome', 'Corte Infantil');
            await page.selectOption('#servico-categoria', 'Corte');
            await page.fill('#servico-preco', '35.00');
            await page.fill('#servico-duracao', '25');
            await page.click('#btn-salvar-servico');
            await page.waitForFunction(() => document.querySelector('#lista-servicos').textContent.includes('Corte Infantil'));

            // Desativar e reativar serviço
            const linhaInfantil = page.locator('#lista-servicos tr', { hasText: 'Corte Infantil' });
            await linhaInfantil.locator('button[data-acao="servico-alternar"]').click();
            await page.waitForFunction(() => document.querySelector('#lista-servicos').textContent.includes('Inativo'));
            await linhaInfantil.locator('button[data-acao="servico-alternar"]').click();

            // Novo adicional
            await page.fill('#adicional-nome', 'Óleo de Barba Premium');
            await page.fill('#adicional-preco', '12.00');
            await page.fill('#adicional-duracao', '5');
            await page.click('#btn-salvar-adicional');
            await page.waitForFunction(() => document.querySelector('#lista-extras').textContent.includes('Óleo de Barba Premium'));
        });

        /* 7. Cálculo em tempo real (preço e duração) e bloqueio fora do expediente */
        const dataTeste = dataAmanhaISO();
        await testar('07. Preço em tempo real, duração e bloqueio fora do expediente', async () => {
            await page.click('nav a[data-rota="agendar"]');
            await page.selectOption('#cliente-cadastrado', { label: 'Lucas Andrade ((85) 99888-9999)' });
            assert.equal(await page.inputValue('#nome'), 'Lucas Andrade');

            await page.selectOption('#servico', 'COMBO'); // R$ 85,00 / 60 min
            await page.selectOption('#barbeiro', { index: 1 }); // Rafael Lima (SENIOR + R$ 10,00)
            await page.check('#form-reserva input[name="adicional"][value="SOBRANCELHA"]'); // + R$ 15,00 / 10 min
            await page.fill('#quantidade', '2');
            await page.locator('#prioridade').fill('4');
            await page.locator('#prioridade').dispatchEvent('input');
            await page.check('#form-reserva input[name="modalidade"][value="BARBEARIA"]');
            await page.fill('#data', dataTeste);
            await page.fill('#horario', '10:00');

            // (85 + 10 + 15) * 2 = R$ 220,00 | (60 + 10) * 2 = 140 min -> 12:20
            const valorLive = await page.locator('#valor-tempo-real').textContent();
            assert.match(valorLive, /220,00/);
            const fimPrevisto = await page.locator('#fim-previsto').textContent();
            assert.match(fimPrevisto, /140 min/);
            assert.match(fimPrevisto, /12:20/);
            assert.equal(await page.locator('#valor-prioridade').textContent(), '4/5');

            // Tentar horário antes das 09:00
            await page.fill('#horario', '08:30');
            await page.click('#btn-adicionar');
            await page.waitForSelector('#mensagens:not([hidden])');
            assert.match(await page.locator('#mensagens').textContent(), /expediente/i);

            // Tentar horário que ultrapassa 21:00 (20:00 + 140 min = 22:20)
            await page.fill('#horario', '20:00');
            await page.click('#btn-adicionar');
            await page.waitForSelector('#mensagens:not([hidden])');
            assert.match(await page.locator('#mensagens').textContent(), /ultrapassa/i);

            // Registrar agendamento válido (1 vaga -> R$ 110,00, 70 min, 10:00–11:10)
            await page.fill('#quantidade', '1');
            await page.locator('#prioridade').fill('0');
            await page.locator('#prioridade').dispatchEvent('input');
            await page.fill('#horario', '10:00');
            await page.fill('#observacoes', 'Acabamento com navalha');
            await page.click('#btn-adicionar');

            assert.equal(await page.evaluate(() => location.hash), '#/agendar');
            assert.equal(await page.evaluate(() => document.activeElement?.id), 'nome');
            assert.equal(await page.inputValue('#prioridade'), '0');
            assert.match(await page.locator('#valor-tempo-real').textContent(), /0,00/);
            await page.click('nav a[data-rota="agenda"]');
            assert.equal(await page.locator('#lista-reservas article').count(), 1);
            assert.match(await page.locator('#lista-reservas article').first().textContent(), /110,00/);
            assert.match(await page.locator('#lista-reservas article').first().textContent(), /Flexível \(0\/5\)/);
            assert.match(await page.locator('#resultado').textContent(), /1 agendamento.*110,00/);
        });

        /* 8. Conflito de horário, grade de horários disponíveis e múltiplos agendamentos */
        await testar('08. Prevenção de conflito de horário, grade disponível e edição', async () => {
            // Filtrar pela data de teste e profissional Rafael para conferir grade ocupada
            await page.fill('#filtro-data', dataTeste);
            await page.selectOption('#filtro-profissional', { index: 1 });
            assert.equal(await page.locator('button.slot-horario[data-horario="10:00"]').getAttribute('data-ocupado'), 'true');
            assert.equal(await page.locator('button.slot-horario[data-horario="10:30"]').getAttribute('data-ocupado'), 'true');
            assert.equal(await page.locator('button.slot-horario[data-horario="11:00"]').getAttribute('data-ocupado'), 'true');
            assert.equal(await page.locator('button.slot-horario[data-horario="11:30"]').getAttribute('data-ocupado'), 'false');

            // Tentar conflito às 10:30 com o mesmo barbeiro
            await page.click('nav a[data-rota="agendar"]');
            await page.fill('#nome', 'Pedro Conflito');
            await page.selectOption('#servico', 'SOCIAL');
            await page.selectOption('#barbeiro', { index: 1 });
            await page.check('#form-reserva input[name="modalidade"][value="BARBEARIA"]');
            await page.fill('#data', dataTeste);
            await page.fill('#horario', '10:30');
            await page.click('#btn-adicionar');

            await page.waitForSelector('#mensagens:not([hidden])');
            assert.match(await page.locator('#mensagens').textContent(), /Conflito de horário/i);

            // Registrar agendamento 2 às 14:00 (Em domicílio, prioridade 2, com auto-cadastro de cliente)
            await page.fill('#nome', 'Bruno Costa');
            await page.fill('#telefone', '(85) 98765-4321');
            await page.check('#salvar-novo-cliente');
            await page.selectOption('#servico', 'SOCIAL'); // R$ 40,00
            await page.selectOption('#barbeiro', '');
            await page.check('#form-reserva input[name="profissional"][value="JUNIOR"]');
            await page.locator('#prioridade').fill('2');
            await page.locator('#prioridade').dispatchEvent('input');
            await page.check('#form-reserva input[name="modalidade"][value="DOMICILIO"]');
            await page.fill('#data', dataTeste);
            await page.fill('#horario', '14:00');
            await page.click('#btn-adicionar');
            assert.equal(await page.evaluate(() => location.hash), '#/agendar');
            assert.equal(await page.evaluate(() => document.activeElement?.id), 'nome');
            await page.click('nav a[data-rota="agenda"]');

            // Registrar agendamento 3 clicando na grade de horários às 16:00 (Diego Master, prioridade 5, R$ 120 + 25 = 145)
            await page.click('#btn-limpar-filtros');
            await page.fill('#filtro-data', dataTeste);
            await page.locator('button.slot-horario[data-horario="16:00"]').click();
            await page.waitForFunction(() => location.hash === '#/agendar');
            assert.equal(await page.inputValue('#horario'), '16:00');

            await page.fill('#nome', 'André Nogueira');
            await page.selectOption('#servico', 'PLATINADO'); // R$ 120,00 / 120 min
            await page.selectOption('#barbeiro', { index: 2 }); // Diego Santos (MASTER + R$ 25,00)
            await page.locator('#prioridade').fill('5');
            await page.locator('#prioridade').dispatchEvent('input');
            await page.check('#form-reserva input[name="modalidade"][value="BARBEARIA"]');
            await page.click('#btn-adicionar');
            assert.equal(await page.evaluate(() => location.hash), '#/agendar');
            assert.equal(await page.evaluate(() => document.activeElement?.id), 'nome');
            await page.click('nav a[data-rota="agenda"]');

            const cartaoAndre = page.locator('#lista-reservas article', { hasText: 'André Nogueira' });
            assert.match(await cartaoAndre.textContent(), /Urgente \(5\/5\)/);
            assert.equal(await cartaoAndre.locator('.prioridade-alta').count(), 1);

            await page.click('#btn-limpar-filtros');
            assert.equal(await page.locator('#lista-reservas article').count(), 3);

            // Editar agendamento de Bruno Costa
            await page.locator('#lista-reservas article', { hasText: 'Bruno Costa' })
                .locator('button[data-acao="editar"]').click();
            await page.waitForFunction(() => location.hash === '#/agendar');
            await page.fill('#observacoes', 'Rua das Flores, 120');
            await page.click('#btn-adicionar');
            assert.equal(await page.evaluate(() => location.hash), '#/agendar');
            assert.equal(await page.evaluate(() => document.activeElement?.id), 'nome');
            await page.click('nav a[data-rota="agenda"]');
            assert.match(await page.locator('#lista-reservas').textContent(), /Rua das Flores, 120/);
        });

        /* 9. Busca, filtros, ordenação e consulta por profissional/histórico */
        await testar('09. Agenda: busca, filtros, ordenação e vínculos com Clientes/Equipe', async () => {
            await page.fill('#busca-cliente', 'Bruno');
            assert.equal(await page.locator('#lista-reservas article').count(), 1);
            await page.fill('#busca-cliente', '');

            await page.selectOption('#filtro-modalidade', 'DOMICILIO');
            assert.equal(await page.locator('#lista-reservas article').count(), 1);
            await page.selectOption('#filtro-modalidade', '');

            // Ordenação por valor (André R$ 145 > Lucas R$ 110 > Bruno R$ 40)
            await page.selectOption('#ordenar-lista', 'valor');
            let primeiroNome = await page.locator('#lista-reservas article').first().textContent();
            assert.match(primeiroNome, /André Nogueira/);

            // Ordenação por nome A-Z (André, Bruno, Lucas)
            await page.selectOption('#ordenar-lista', 'nome');
            primeiroNome = await page.locator('#lista-reservas article').first().textContent();
            assert.match(primeiroNome, /André Nogueira/);

            // Ordenação por prioridade (André 5, Lucas 4, Bruno 2)
            await page.selectOption('#ordenar-lista', 'prioridade');
            primeiroNome = await page.locator('#lista-reservas article').first().textContent();
            assert.match(primeiroNome, /André Nogueira/);

            // Ordenação por horário (Lucas 10:00, Bruno 14:00, André 16:00)
            await page.selectOption('#ordenar-lista', 'horario');
            primeiroNome = await page.locator('#lista-reservas article').first().textContent();
            assert.match(primeiroNome, /Lucas Andrade/);

            // Histórico inline em Clientes
            await page.click('nav a[data-rota="clientes"]');
            await page.locator('#lista-clientes .linha-cadastro', { hasText: 'Lucas Andrade' })
                .locator('button[data-acao="cliente-historico"]').click();
            assert.match(await page.locator('#lista-clientes .historico-inline').textContent(), /Combo Corte \+ Barba/);

            // Atendimentos por profissional em Equipe
            await page.click('nav a[data-rota="equipe"]');
            await page.locator('#lista-equipe .linha-cadastro', { hasText: 'Rafael Lima' })
                .locator('button[data-acao="equipe-atendimentos"]').click();
            await page.waitForFunction(() => location.hash === '#/agenda');
            assert.equal(await page.locator('#lista-reservas article').count(), 1);
            await page.click('#btn-limpar-filtros');
        });

        /* 10. Integridade referencial entre cadastros vinculados */
        await testar('10. Integridade referencial: bloqueio de exclusão com vínculos', async () => {
            await page.click('nav a[data-rota="clientes"]');
            await page.locator('#lista-clientes .linha-cadastro', { hasText: 'Lucas Andrade' })
                .locator('button[data-acao="cliente-excluir"]').click();
            await page.waitForSelector('#modal-confirmacao[open]');
            await page.click('#btn-confirmar-remocao');
            await page.waitForFunction(() => document.querySelector('#notificacao').textContent.includes('vinculados'));
            assert.equal(await page.locator('#lista-clientes .linha-cadastro', { hasText: 'Lucas Andrade' }).count(), 1);

            await page.click('nav a[data-rota="equipe"]');
            await page.locator('#lista-equipe .linha-cadastro', { hasText: 'Rafael Lima' })
                .locator('button[data-acao="equipe-excluir"]').click();
            await page.waitForSelector('#modal-confirmacao[open]');
            await page.click('#btn-confirmar-remocao');
            await page.waitForFunction(() => document.querySelector('#notificacao').textContent.includes('vinculados'));

            // Bloquear mudança de categoria com agendamento ativo
            await page.locator('#lista-equipe .linha-cadastro', { hasText: 'Rafael Lima' })
                .locator('button[data-acao="equipe-editar"]').click();
            await page.selectOption('#equipe-categoria', 'MASTER');
            await page.click('#btn-salvar-equipe');
            await page.waitForSelector('#mensagens-equipe:not([hidden])');
            assert.match(await page.locator('#mensagens-equipe').textContent(), /pendentes vinculados/i);
        });

        /* 11. Pagamentos, bloqueio de edição de pago, estorno, filtro período e CSVs */
        await testar('11. Financeiro: pagamentos, estorno via modal, filtro de período e CSV', async () => {
            await page.click('nav a[data-rota="agenda"]');
            // Concluir Lucas (R$ 110,00) e Bruno (R$ 40,00)
            await page.locator('#lista-reservas article', { hasText: 'Lucas Andrade' })
                .locator('button[data-acao="alternar"]').click();
            await page.locator('#lista-reservas article', { hasText: 'Bruno Costa' })
                .locator('button[data-acao="alternar"]').click();

            // Exportar CSV da Agenda
            const [downloadAgenda] = await Promise.all([
                page.waitForEvent('download'),
                page.click('#btn-exportar')
            ]);
            assert.equal(downloadAgenda.suggestedFilename(), 'agenda-ferro-e-navalha.csv');
            const csvAgendaPath = await downloadAgenda.path();
            const csvAgendaConteudo = fs.readFileSync(csvAgendaPath, 'utf8');
            assert.match(csvAgendaConteudo, /Lucas Andrade/);
            assert.match(csvAgendaConteudo, /110,00/);

            // Financeiro
            await page.click('nav a[data-rota="financeiro"]');
            assert.match(await page.locator('#fin-previsto').textContent(), /145,00/);
            assert.match(await page.locator('#fin-pendente').textContent(), /150,00/);

            // Registrar pagamento de Lucas via PIX e Bruno via CARTAO_CREDITO
            const linhaLucas = page.locator('#lista-financeiro .linha-cadastro', { hasText: 'Lucas Andrade' });
            await linhaLucas.locator('select').selectOption('PIX');
            await linhaLucas.locator('button[data-acao="fin-pagar"]').click();
            await page.waitForFunction(() => document.querySelector('#fin-qtd').textContent === '1');

            const linhaBruno = page.locator('#lista-financeiro .linha-cadastro', { hasText: 'Bruno Costa' });
            await linhaBruno.locator('select').selectOption('CARTAO_CREDITO');
            await linhaBruno.locator('button[data-acao="fin-pagar"]').click();
            await page.waitForFunction(() => document.querySelector('#fin-qtd').textContent === '2');

            assert.match(await page.locator('#fin-recebido').textContent(), /150,00/);
            assert.match(await page.locator('#fin-pendente').textContent(), /0,00/);
            assert.match(await page.locator('#fin-ticket-medio').textContent(), /75,00/);

            // Exportar CSV Financeiro
            const [downloadFin] = await Promise.all([
                page.waitForEvent('download'),
                page.click('#btn-exportar-financeiro')
            ]);
            assert.equal(downloadFin.suggestedFilename(), 'financeiro-ferro-e-navalha.csv');
            const csvFinPath = await downloadFin.path();
            const csvFinConteudo = fs.readFileSync(csvFinPath, 'utf8');
            assert.match(csvFinConteudo, /Pix/);
            assert.match(csvFinConteudo, /Cartão de crédito/);

            // Bloquear exclusão de agendamento já pago na Agenda
            await page.click('nav a[data-rota="agenda"]');
            await page.locator('#lista-reservas article', { hasText: 'Lucas Andrade' })
                .locator('button[data-acao="excluir"]').click();
            assert.match(await page.locator('#notificacao').textContent(), /Estorne o pagamento/i);

            // Estornar pagamento de Bruno via modal próprio
            await page.click('nav a[data-rota="financeiro"]');
            await page.locator('#lista-financeiro .linha-cadastro', { hasText: 'Bruno Costa' })
                .locator('button[data-acao="fin-estornar"]').click();
            await page.waitForSelector('#modal-confirmacao[open]');
            await page.click('#btn-confirmar-remocao');
            await page.waitForFunction(() => document.querySelector('#fin-qtd').textContent === '1');
            assert.match(await page.locator('#fin-recebido').textContent(), /110,00/);
            assert.match(await page.locator('#fin-pendente').textContent(), /40,00/);

            // Filtro por período
            await page.fill('#fin-data-inicio', '2099-01-01');
            assert.equal(await page.locator('#lista-financeiro .linha-cadastro').count(), 0);
            await page.click('#btn-limpar-fin');
            assert.equal(await page.locator('#lista-financeiro .linha-cadastro').count(), 2);
        });

        /* 12. Cancelamento e exclusão de agendamento via modal + Persistência + Tema */
        await testar('12. Cancelamento, exclusão via modal, tema escuro e persistência após reload', async () => {
            await page.click('nav a[data-rota="agenda"]');
            const linhaAndre = page.locator('#lista-reservas article', { hasText: 'André Nogueira' });
            await linhaAndre.locator('button[data-acao="cancelar"]').click();
            await page.waitForFunction(() => document.querySelector('#lista-reservas').textContent.includes('Cancelado'));

            // Alternar para tema escuro
            assert.equal(await page.evaluate(() => document.documentElement.dataset.tema), 'claro');
            await page.click('#btn-tema');
            assert.equal(await page.evaluate(() => document.documentElement.dataset.tema), 'escuro');
            assert.equal(await page.locator('#btn-tema').getAttribute('aria-pressed'), 'true');

            // Captura em tema escuro (1920x1080)
            await page.screenshot({ path: path.join(PASTA_CAPTURAS, 'agenda-1920x1080-escuro.png'), fullPage: true });

            // Recarregar e validar persistência completa
            await page.reload({ waitUntil: 'networkidle' });
            assert.equal(await page.evaluate(() => document.documentElement.dataset.tema), 'escuro');
            assert.equal(await page.locator('#lista-reservas article').count(), 3);

            // Voltar para tema claro (padrão) e excluir André via modal
            await page.click('#btn-tema');
            assert.equal(await page.evaluate(() => document.documentElement.dataset.tema), 'claro');

            await page.locator('#lista-reservas article', { hasText: 'André Nogueira' })
                .locator('button[data-acao="excluir"]').click();
            await page.waitForSelector('#modal-confirmacao[open]');
            await page.click('#btn-confirmar-remocao');
            await page.waitForFunction(() => document.querySelectorAll('#lista-reservas article').length === 2);

            const linhaBruno = page.locator('#lista-reservas article', { hasText: 'Bruno Costa' });
            const concluidoInicial = await linhaBruno.evaluate(linha => linha.classList.contains('concluido'));
            await linhaBruno.locator('button[data-acao="alternar"]').click();
            await page.waitForFunction(inicial => Array.from(document.querySelectorAll('#lista-reservas article'))
                .find(linha => linha.textContent.includes('Bruno Costa'))?.classList.contains('concluido') !== inicial, concluidoInicial);
            assert.equal(await linhaBruno.evaluate(linha => linha.classList.contains('concluido')), !concluidoInicial);
            await linhaBruno.locator('button[data-acao="alternar"]').click();
            await page.waitForFunction(inicial => Array.from(document.querySelectorAll('#lista-reservas article'))
                .find(linha => linha.textContent.includes('Bruno Costa'))?.classList.contains('concluido') === inicial, concluidoInicial);
        });

        /* 13. Acessibilidade por teclado */
        await testar('13. Acessibilidade por teclado (pular conteúdo, navegação e Escape no modal)', async () => {
            await page.reload({ waitUntil: 'networkidle' });
            await page.keyboard.press('Tab');
            const focado = await page.evaluate(() => document.activeElement?.className);
            assert.equal(focado, 'pular');
            await page.keyboard.press('Enter');
            assert.equal(await page.evaluate(() => document.activeElement?.id), 'conteudo');

            // Navegar até link do menu via teclado e ativar com Enter
            await page.locator('nav a[data-rota="servicos"]').focus();
            await page.keyboard.press('Enter');
            await page.waitForFunction(() => location.hash === '#/servicos');

            // Abrir modal e fechar com Escape
            await page.click('nav a[data-rota="agenda"]');
            await page.locator('#lista-reservas article', { hasText: 'Bruno Costa' })
                .locator('button[data-acao="excluir"]').click();
            await page.waitForSelector('#modal-confirmacao[open]');
            await page.keyboard.press('Escape');
            await page.waitForFunction(() => !document.getElementById('modal-confirmacao').open);
        });

        /* 14. Responsividade e capturas reais nas 4 resoluções */
        await testar('14. Responsividade (zero overflow) e capturas nas 4 resoluções', async () => {
            const resolucoes = [
                { nome: '1920x1080', width: 1920, height: 1080, rotasCaptura: ['inicio', 'agenda', 'agendar', 'financeiro'] },
                { nome: '1366x768', width: 1366, height: 768, rotasCaptura: ['agenda', 'clientes', 'servicos', 'equipe'] },
                { nome: '768x1024', width: 768, height: 1024, rotasCaptura: ['agenda', 'agendar'] },
                { nome: '375x812', width: 375, height: 812, rotasCaptura: ['inicio', 'agenda', 'agendar'] }
            ];

            const todasRotas = ['inicio', 'agenda', 'agendar', 'clientes', 'servicos', 'equipe', 'financeiro'];

            for (const res of resolucoes) {
                await page.setViewportSize({ width: res.width, height: res.height });
                for (const rota of todasRotas) {
                    await page.click(`nav a[data-rota="${rota}"]`);
                    await page.waitForFunction(r => location.hash === `#/${r}`, rota);
                    const overflow = await page.evaluate(() => ({
                        scrollWidth: document.documentElement.scrollWidth,
                        innerWidth: window.innerWidth
                    }));
                    assert.ok(
                        overflow.scrollWidth <= overflow.innerWidth + 1,
                        `Overflow horizontal em ${res.nome} na rota ${rota}: ${overflow.scrollWidth} > ${overflow.innerWidth}`
                    );

                    if (res.rotasCaptura.includes(rota)) {
                        await page.screenshot({
                            path: path.join(PASTA_CAPTURAS, `${rota}-${res.nome}.png`),
                            fullPage: true
                        });
                    }
                }
            }
        });

        /* 15. Tratamento de falhas de armazenamento (Storage bloqueado/corrompido) */
        await testar('15. Tratamento gracioso de falha de armazenamento local', async () => {
            const ctxFalha = await navegador.newContext({ viewport: { width: 1366, height: 768 } });
            const pageFalha = await ctxFalha.newPage();
            const errosFalha = [];
            pageFalha.on('pageerror', e => errosFalha.push(e.message));
            pageFalha.on('console', m => { if (m.type() === 'error') errosFalha.push(m.text()); });

            await pageFalha.addInitScript(() => {
                Object.defineProperty(window, 'localStorage', {
                    get() {
                        throw new DOMException('Armazenamento bloqueado para teste', 'SecurityError');
                    }
                });
            });

            await pageFalha.goto(baseUrl, { waitUntil: 'networkidle' });
            const notif = await pageFalha.locator('#notificacao').textContent();
            assert.match(notif, /Armazenamento indisponível/i);
            assert.equal(await pageFalha.locator('#btn-adicionar').isDisabled(), true);
            assert.equal(errosFalha.length, 0, `Erros inesperados no console em falha de storage: ${errosFalha.join('; ')}`);
            await ctxFalha.close();
        });

        /* 16. Verificação da versão autocontida gerada automaticamente (dist/autocontido.html) */
        await testar('16. Artefato autocontido (dist/autocontido.html) gerado de src/ opera sem erros', async () => {
            const ctxAuto = await navegador.newContext({ viewport: { width: 1366, height: 768 } });
            const pageAuto = await ctxAuto.newPage();
            const errosAuto = [];
            pageAuto.on('pageerror', e => errosAuto.push(e.message));
            pageAuto.on('console', m => { if (m.type() === 'error') errosAuto.push(m.text()); });

            await pageAuto.goto(`${baseUrl}/autocontido.html`, { waitUntil: 'networkidle' });
            await pageAuto.click('nav a[data-rota="servicos"]');
            await pageAuto.waitForFunction(() => location.hash === '#/servicos');
            assert.equal(await pageAuto.locator('#lista-servicos tr').count(), 6);
            assert.equal(errosAuto.length, 0, `Erros no autocontido.html: ${errosAuto.join('; ')}`);
            await ctxAuto.close();
        });

        /* 17. Zero erros no console */
        await testar('17. Zero erros no console e zero pageerrors', async () => {
            assert.equal(errosConsole.length, 0, `Erros no console: ${errosConsole.join(' | ')}`);
            assert.equal(errosPagina.length, 0, `Exceções não tratadas: ${errosPagina.join(' | ')}`);
        });

        await contexto.close();
    } finally {
        await navegador.close();
        servidor.close();
    }

    const resumoPath = path.join(PASTA_CAPTURAS, 'resumo-execucao.json');
    fs.writeFileSync(resumoPath, JSON.stringify({ executadoEm: new Date().toISOString(), resultados }, null, 2));
    console.log(`\nConcluído: ${resultados.filter(r => r.status === 'PASSOU').length}/${resultados.length} grupos aprovados.`);
}

executarSuite().catch(erro => {
    console.error('Execução interrompida por falha:', erro);
    process.exit(1);
});
