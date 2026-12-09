/* ==========================================================================
   VIEW DE RESUMO E VISÃO GERAL (#/inicio)
   Refatorado de src/js/resumo.js (desacoplando o cálculo do DOM de cartões).
   ========================================================================== */

const ViewInicio = {
    renderizar(estado) {
        const hoje = hojeISO();
        const resumo = CalculadoraDominio.calcularResumoInicio(estado.agendamentos, estado.pagamentos, hoje);

        obterPorId('resumo-hoje').textContent = String(resumo.hoje);
        obterPorId('resumo-pendentes').textContent = String(resumo.pendentes);
        obterPorId('resumo-atendidos').textContent = String(resumo.concluidos);
        obterPorId('total-geral').textContent = formatarMoeda(resumo.faturamentoPrevisto);
        obterPorId('resumo-recebido').textContent = `Recebido: ${formatarMoeda(resumo.faturamentoRecebido)}`;
        obterPorId('ticket-medio').textContent = formatarMoeda(resumo.ticketMedio);

        const agora = horaAtualHHMM();
        const proximos = estado.agendamentos
            .filter(item => item.status === 'AGENDADO' && (item.data > hoje || (item.data === hoje && item.horario >= agora)))
            .slice()
            .sort(ESTRATEGIAS_ORDENACAO.horario)
            .slice(0, CONFIGURACAO.limites.proximosInicioMax);

        const linhas = proximos.map(item => {
            const linha = criarElemento('div', undefined, 'linha-cadastro');
            const info = criarElemento('div');
            const titulo = `${item.horario} · ${item.clienteNome}`;
            const subtexto = [
                formatarDataBR(item.data),
                item.servicoNome,
                item.profissionalNome || CATEGORIAS_PROFISSIONAL[item.categoriaProfissional]?.rotulo || ''
            ].filter(Boolean).join(' · ');
            info.append(criarElemento('strong', titulo), criarElemento('small', subtexto));

            const acoes = criarElemento('div', undefined, 'acoes-linha');
            acoes.append(
                criarBotaoAcao('inicio-ver-agenda', 'Abrir na agenda', item.id),
                criarBotaoAcao('inicio-atender', 'Concluir', item.id, 'primario')
            );
            linha.append(info, acoes);
            return linha;
        });

        preencherListaSimples('proximos', linhas, 'Nenhum atendimento futuro pendente.');
    }
};
