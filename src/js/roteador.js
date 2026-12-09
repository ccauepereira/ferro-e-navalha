/* ==========================================================================
   ROTEADOR HASH SPA (Vanilla JS — 7 rotas + histórico + rotas inválidas)
   ========================================================================== */

const ROTAS = Object.freeze({
    inicio: Object.freeze({ titulo: 'Início', descricao: 'Acompanhe o movimento da barbearia.' }),
    agenda: Object.freeze({ titulo: 'Agenda', descricao: 'Consulte os horários e organize as reservas.' }),
    agendar: Object.freeze({ titulo: 'Agendar', descricao: 'Escolha cliente, serviço, profissional e horário.' }),
    clientes: Object.freeze({ titulo: 'Clientes', descricao: 'Gerencie contatos e consulte o histórico.' }),
    servicos: Object.freeze({ titulo: 'Serviços', descricao: 'Gerencie o catálogo de serviços e adicionais.' }),
    equipe: Object.freeze({ titulo: 'Equipe', descricao: 'Gerencie os profissionais e sua disponibilidade.' }),
    financeiro: Object.freeze({ titulo: 'Financeiro', descricao: 'Acompanhe pagamentos e valores do período.' })
});

class RoteadorHash {
    constructor(aoMudarRota, aoRotaInvalida) {
        this.aoMudarRota = aoMudarRota;
        this.aoRotaInvalida = aoRotaInvalida;
        this.rotaAtual = 'inicio';
    }

    iniciar() {
        window.addEventListener('hashchange', () => this.sincronizar());
        this.sincronizar();
    }

    obterRotaDoHash() {
        const bruto = window.location.hash.replace(/^#\/?/, '').split('?')[0].trim();
        if (!bruto) {
            return { rota: 'inicio', invalida: false, vazio: true };
        }
        if (pertenceA(ROTAS, bruto)) {
            return { rota: bruto, invalida: false, vazio: false };
        }
        return { rota: 'inicio', invalida: true, solicitada: bruto, vazio: false };
    }

    navegar(rota) {
        const destino = pertenceA(ROTAS, rota) ? rota : 'inicio';
        if (window.location.hash !== `#/${destino}`) {
            window.location.hash = `/${destino}`;
        } else {
            this.aplicarRota(destino);
        }
        window.scrollTo(0, 0);
    }

    sincronizar() {
        const analise = this.obterRotaDoHash();
        if (analise.vazio) {
            window.history.replaceState(null, '', '#/inicio');
        } else if (analise.invalida) {
            window.history.replaceState(null, '', '#/inicio');
            if (this.aoRotaInvalida) {
                this.aoRotaInvalida(analise.solicitada);
            }
        }
        this.aplicarRota(analise.rota);
    }

    aplicarRota(rota) {
        this.rotaAtual = rota;
        for (const pagina of document.querySelectorAll('[data-pagina]')) {
            pagina.hidden = pagina.dataset.pagina !== rota;
        }
        for (const link of document.querySelectorAll('[data-rota]')) {
            if (link.dataset.rota === rota) {
                link.setAttribute('aria-current', 'page');
            } else {
                link.removeAttribute('aria-current');
            }
        }

        const metadados = ROTAS[rota];
        obterPorId('caminho-pagina').textContent = `Recepção / ${rota}`;
        obterPorId('titulo-pagina').textContent = metadados.titulo;
        obterPorId('descricao-pagina').textContent = metadados.descricao;
        document.title = `Ferro & Navalha | ${metadados.titulo}`;

        if (this.aoMudarRota) {
            this.aoMudarRota(rota);
        }
    }
}
