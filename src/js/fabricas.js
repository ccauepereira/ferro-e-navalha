/* ==========================================================================
   SIMPLE FACTORIES — CONSTRUÇÃO DE ENTIDADES VÁLIDAS DE DOMÍNIO
   Garante invariantes e snapshot de valor/duração no momento da criação.
   ========================================================================== */

const FabricaEntidades = Object.freeze({
    criarAgendamento(dados, contexto, anterior = null) {
        ValidadorDominio.validarAgendamento(dados, contexto, anterior);
        const servico = contexto.servicos.find(item => item.id === dados.servicoId);
        const profissional = contexto.profissionais.find(item => item.id === dados.profissionalId) || null;
        const adicionaisUnicos = [...new Set(dados.adicionaisIds)];
        const adicionaisNomes = adicionaisUnicos
            .map(id => contexto.adicionais.find(item => item.id === id)?.nome)
            .filter(Boolean);

        const valorCentavos = CalculadoraDominio.calcularValorCentavos(dados, contexto.servicos, contexto.adicionais);
        const duracaoMinutos = CalculadoraDominio.calcularDuracaoMinutos(dados, contexto.servicos, contexto.adicionais);

        return {
            id: anterior ? anterior.id : gerarId('agd'),
            clienteId: dados.clienteId || null,
            clienteNome: dados.clienteNome,
            telefone: dados.telefone,
            servicoId: servico.id,
            servicoNome: servico.nome,
            categoriaProfissional: dados.categoriaProfissional,
            profissionalId: profissional ? profissional.id : null,
            profissionalNome: profissional ? profissional.nome : null,
            adicionaisIds: adicionaisUnicos,
            adicionaisNomes,
            quantidade: dados.quantidade,
            prioridade: dados.prioridade,
            modalidade: dados.modalidade,
            data: dados.data,
            horario: dados.horario,
            observacoes: dados.observacoes,
            duracaoMinutos,
            valorCentavos,
            status: anterior ? anterior.status : 'AGENDADO',
            criadoEm: anterior ? anterior.criadoEm : Date.now(),
            atualizadoEm: Date.now()
        };
    },

    criarCliente(dados, anterior = null) {
        const normalizado = {
            nome: String(dados.nome ?? '').trim(),
            telefone: String(dados.telefone ?? '').trim(),
            email: String(dados.email ?? '').trim(),
            observacoes: String(dados.observacoes ?? '').trim()
        };
        ValidadorDominio.validarCliente(normalizado);
        return {
            id: anterior ? anterior.id : gerarId('cli'),
            ...normalizado,
            criadoEm: anterior ? anterior.criadoEm : Date.now()
        };
    },

    criarServico(dados, anterior = null) {
        const normalizado = {
            nome: String(dados.nome ?? '').trim(),
            categoria: String(dados.categoria ?? 'Corte').trim(),
            precoCentavos: dados.precoCentavos,
            duracaoMinutos: dados.duracaoMinutos,
            ativo: anterior ? anterior.ativo : true
        };
        ValidadorDominio.validarServico(normalizado);
        return {
            id: anterior ? anterior.id : gerarId('srv'),
            ...normalizado
        };
    },

    criarAdicional(dados, anterior = null) {
        const normalizado = {
            nome: String(dados.nome ?? '').trim(),
            precoCentavos: dados.precoCentavos,
            duracaoMinutos: dados.duracaoMinutos,
            ativo: anterior ? anterior.ativo : true
        };
        ValidadorDominio.validarAdicional(normalizado);
        return {
            id: anterior ? anterior.id : gerarId('add'),
            ...normalizado
        };
    },

    criarProfissional(dados, anterior = null) {
        const normalizado = {
            nome: String(dados.nome ?? '').trim(),
            especialidade: String(dados.especialidade ?? '').trim(),
            categoria: String(dados.categoria ?? 'JUNIOR').trim(),
            disponibilidade: String(dados.disponibilidade ?? '').trim() || 'Seg a Sáb · 09h às 21h',
            ativo: anterior ? anterior.ativo : true
        };
        ValidadorDominio.validarProfissional(normalizado);
        return {
            id: anterior ? anterior.id : gerarId('pro'),
            ...normalizado
        };
    },

    criarPagamento(dados) {
        ValidadorDominio.validarPagamento(dados);
        return {
            id: gerarId('pag'),
            agendamentoId: dados.agendamentoId,
            formaPagamento: dados.formaPagamento,
            valorCentavos: dados.valorCentavos,
            registradoEm: new Date().toISOString()
        };
    }
});
