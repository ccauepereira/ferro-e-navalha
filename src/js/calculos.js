/* ==========================================================================
   CÁLCULOS DE DOMÍNIO (Funções puras sem acesso ao DOM, em centavos inteiros)
   Refatorado de src/js/calculos.js (evoluindo calcularSubtotal para barbearia).
   ========================================================================== */

function calcularSubtotal(precoServicoCentavos, adicionalProfissionalCentavos, somaAdicionaisCentavos, quantidade) {
    const valores = [precoServicoCentavos, adicionalProfissionalCentavos, somaAdicionaisCentavos, quantidade];
    for (const valor of valores) {
        if (!Number.isFinite(valor)) {
            return 0;
        }
    }
    if (precoServicoCentavos < 0 || adicionalProfissionalCentavos < 0 || somaAdicionaisCentavos < 0) {
        return 0;
    }
    if (!Number.isInteger(quantidade) || quantidade < CONFIGURACAO.limites.vagasMin || quantidade > CONFIGURACAO.limites.vagasMax) {
        return 0;
    }
    return (precoServicoCentavos + adicionalProfissionalCentavos + somaAdicionaisCentavos) * quantidade;
}

const CalculadoraDominio = Object.freeze({
    calcularValorCentavos(dados, servicos, adicionais) {
        const servico = servicos.find(item => item.id === dados.servicoId);
        const categoria = CATEGORIAS_PROFISSIONAL[dados.categoriaProfissional];
        if (!servico || !categoria) {
            return 0;
        }
        const adicionaisUnicos = [...new Set(dados.adicionaisIds || [])];
        const somaAdicionais = adicionaisUnicos.reduce((total, id) => {
            const extra = adicionais.find(item => item.id === id);
            return total + (extra ? extra.precoCentavos : 0);
        }, 0);
        return calcularSubtotal(servico.precoCentavos, categoria.adicionalCentavos, somaAdicionais, dados.quantidade);
    },

    calcularDuracaoMinutos(dados, servicos, adicionais) {
        const servico = servicos.find(item => item.id === dados.servicoId);
        if (!servico) {
            return 0;
        }
        const quantidade = Number.isInteger(dados.quantidade) && dados.quantidade >= 1 ? dados.quantidade : 1;
        const adicionaisUnicos = [...new Set(dados.adicionaisIds || [])];
        const somaExtras = adicionaisUnicos.reduce((total, id) => {
            const extra = adicionais.find(item => item.id === id);
            return total + (extra ? extra.duracaoMinutos : 0);
        }, 0);
        return (servico.duracaoMinutos + somaExtras) * quantidade;
    },

    calcularResumoInicio(agendamentos, pagamentos, dataHoje) {
        const mapaPagamentos = new Map(pagamentos.map(p => [p.agendamentoId, p]));
        const ativos = agendamentos.filter(item => item.status !== 'CANCELADO');
        const hoje = ativos.filter(item => item.data === dataHoje).length;
        const pendentes = agendamentos.filter(item => item.status === 'AGENDADO').length;
        const concluidos = agendamentos.filter(item => item.status === 'ATENDIDO').length;
        const faturamentoPrevisto = ativos.reduce((soma, item) => soma + item.valorCentavos, 0);
        const faturamentoRecebido = agendamentos
            .filter(item => item.status === 'ATENDIDO' && mapaPagamentos.has(item.id))
            .reduce((soma, item) => soma + mapaPagamentos.get(item.id).valorCentavos, 0);
        const ticketMedio = ativos.length > 0 ? Math.round(faturamentoPrevisto / ativos.length) : 0;

        return {
            hoje,
            pendentes,
            concluidos,
            faturamentoPrevisto,
            faturamentoRecebido,
            ticketMedio
        };
    },

    calcularResumoFinanceiro(agendamentosFiltrados, pagamentos) {
        const mapaPagamentos = new Map(pagamentos.map(p => [p.agendamentoId, p]));
        const agendados = agendamentosFiltrados.filter(item => item.status === 'AGENDADO');
        const atendidos = agendamentosFiltrados.filter(item => item.status === 'ATENDIDO');
        const pagos = atendidos.filter(item => mapaPagamentos.has(item.id));
        const pendentes = atendidos.filter(item => !mapaPagamentos.has(item.id));

        const previstoCentavos = agendados.reduce((soma, item) => soma + item.valorCentavos, 0);
        const recebidoCentavos = pagos.reduce((soma, item) => soma + mapaPagamentos.get(item.id).valorCentavos, 0);
        const pendenteCentavos = pendentes.reduce((soma, item) => soma + item.valorCentavos, 0);
        const ticketMedioCentavos = pagos.length > 0
            ? Math.round(recebidoCentavos / pagos.length)
            : (atendidos.length > 0
                ? Math.round(atendidos.reduce((s, i) => s + i.valorCentavos, 0) / atendidos.length)
                : 0);

        return {
            previstoCentavos,
            recebidoCentavos,
            pendenteCentavos,
            ticketMedioCentavos,
            quantidadePagamentos: pagos.length
        };
    },

    calcularGradeHorarios(data, profissionalId, agendamentos) {
        const slots = [];
        const { aberturaMinutos, fechamentoMinutos, intervaloGradeMinutos } = CONFIGURACAO.expediente;
        const relevantes = agendamentos.filter(item =>
            item.status !== 'CANCELADO' &&
            item.data === data &&
            (!profissionalId || item.profissionalId === profissionalId)
        );

        for (let minuto = aberturaMinutos; minuto < fechamentoMinutos; minuto += intervaloGradeMinutos) {
            const horario = minutosParaHora(minuto);
            const fimSlot = minuto + intervaloGradeMinutos;
            const ocupado = relevantes.some(item => {
                const inicioItem = horaParaMinutos(item.horario);
                const fimItem = inicioItem + (item.duracaoMinutos || CONFIGURACAO.expediente.duracaoPadraoMinutos);
                return minuto < fimItem && inicioItem < fimSlot;
            });
            slots.push({ horario, ocupado });
        }
        return slots;
    }
});
