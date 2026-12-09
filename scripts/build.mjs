#!/usr/bin/env node
/**
 * Gerador determinístico de artefatos dist/ a partir da fonte única de verdade em src/.
 * Uso: node scripts/build.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const RAIZ = path.resolve(__dirname, '..');
const SRC = path.join(RAIZ, 'src');
const DIST = path.join(RAIZ, 'dist');

const ORDEM_CSS = [
    'base/tokens.css',
    'base/reset.css',
    'base/tipografia.css',
    'layout/cabecalho.css',
    'layout/principal.css',
    'componentes/marca.css',
    'componentes/campos.css',
    'componentes/seletores.css',
    'componentes/botoes.css',
    'componentes/mensagens.css',
    'componentes/resumo.css',
    'componentes/comandas.css',
    'componentes/modal.css',
    'layout/responsividade.css'
];

const ORDEM_JS = [
    'configuracao.js',
    'utilitarios.js',
    'calculos.js',
    'validacao.js',
    'fabricas.js',
    'api.js',
    'servicos.js',
    'roteador.js',
    'formulario.js',
    'pedidos.js',
    'resumo.js',
    'modulos.js',
    'principal.js'
];

function lerArquivo(caminho) {
    if (!fs.existsSync(caminho)) {
        throw new Error(`Arquivo-fonte ausente: ${path.relative(RAIZ, caminho)}`);
    }
    return fs.readFileSync(caminho, 'utf8').trimEnd();
}

function expandirPlaceholdersHtml(conteudo, profundidade = 0) {
    if (profundidade > 5) {
        throw new Error('Recursão excessiva detectada ao expandir componentes HTML.');
    }
    const resultado = conteudo.replace(/\{\{([a-z0-9_-]+)\}\}/gi, (_, nome) => {
        const caminhoComponente = path.join(SRC, 'html', 'componentes', `${nome}.html`);
        return lerArquivo(caminhoComponente);
    });
    if (/\{\{[a-z0-9_-]+\}\}/i.test(resultado)) {
        return expandirPlaceholdersHtml(resultado, profundidade + 1);
    }
    return resultado;
}

function compilarHtml() {
    const base = lerArquivo(path.join(SRC, 'html', 'index.html'));
    const aviso = '<!-- GERADO AUTOMATICAMENTE A PARTIR DE src/html/ POR scripts/build.mjs — NÃO EDITAR MANUALMENTE -->\n';
    return aviso + expandirPlaceholdersHtml(base) + '\n';
}

function compilarCss() {
    const aviso = '/* GERADO AUTOMATICAMENTE A PARTIR DE src/css/ POR scripts/build.mjs — NÃO EDITAR MANUALMENTE */\n\n';
    const blocos = ORDEM_CSS.map(relativo => {
        const conteudo = lerArquivo(path.join(SRC, 'css', relativo));
        return `/* --- src/css/${relativo} --- */\n${conteudo}`;
    });
    return aviso + blocos.join('\n\n') + '\n';
}

function compilarJs() {
    const aviso = '// GERADO AUTOMATICAMENTE A PARTIR DE src/js/ POR scripts/build.mjs — NÃO EDITAR MANUALMENTE\n';
    const blocos = ORDEM_JS.map(arquivo => {
        const conteudo = lerArquivo(path.join(SRC, 'js', arquivo))
            .split('\n')
            .map(linha => (linha ? '    ' + linha : ''))
            .join('\n');
        return `    /* --- src/js/${arquivo} --- */\n${conteudo}`;
    });
    const script = `${aviso}(function () {\n    'use strict';\n\n${blocos.join('\n\n')}\n})();\n`;
    // Valida sintaxe do bundle gerado antes de gravar em disco.
    new Function(script);
    return script;
}

function compilarAutocontido(html, css, js) {
    const cssSeguro = css.replace(/<\/style>/gi, '<\\/style>');
    const jsSeguro = js.replace(/<\/script>/gi, '<\\/script>');

    let unico = html.replace(
        /<link\s+rel="stylesheet"\s+href="style\.css"\s*\/?>/i,
        () => `<style>\n${cssSeguro}</style>`
    );
    unico = unico.replace(
        /<script\s+src="script\.js"\s+defer\s*><\/script>\s*/i,
        ''
    );
    unico = unico.replace(
        /<\/body>/i,
        () => `<script>\n${jsSeguro}</script>\n</body>`
    );
    return unico;
}

function executarBuild() {
    fs.mkdirSync(DIST, { recursive: true });

    const html = compilarHtml();
    const css = compilarCss();
    const js = compilarJs();
    const autocontido = compilarAutocontido(html, css, js);

    fs.writeFileSync(path.join(DIST, 'index.html'), html, 'utf8');
    fs.writeFileSync(path.join(DIST, 'style.css'), css, 'utf8');
    fs.writeFileSync(path.join(DIST, 'script.js'), js, 'utf8');
    fs.writeFileSync(path.join(DIST, 'autocontido.html'), autocontido, 'utf8');

    console.log('Build concluído a partir de src/:');
    console.log(' - dist/index.html');
    console.log(' - dist/style.css');
    console.log(' - dist/script.js');
    console.log(' - dist/autocontido.html');
}

executarBuild();
