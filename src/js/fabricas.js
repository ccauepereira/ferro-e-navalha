/* ==========================================================================
   SIMPLE FACTORIES — CONSTRUÇÃO DE ENTIDADES VÁLIDAS DE DOMÍNIO
   Garante invariantes e snapshot de valor/duração no momento da criação.
   ========================================================================== */

const FabricaEntidades = Object.freeze({
    criarAgendamento(dados, contexto, anterior = null) {
        const normalizado = {
            ...dados,
            clienteId: dados.clienteId || null,
            clienteNome: String(dados.clienteNome ?? '').trim(),
            telefone: String(dados.telefone ?? '').trim(),
            profissionalId: dados.profissionalId || null,
            adicionaisIds: Array.isArray(dados.adicionaisIds) ? [...new Set(dados.adicionaisIds)] : dados.adicionaisIds,
            observacoes: String(dados.observacoes ?? '').trim()
        };

        ValidadorDominio.validarAgendamento(normalizado, contexto, anterior);
        const servico = contexto.servicos.find(item => item.id === normalizado.servicoId);
        const profissional = contexto.profissionais.find(item => item.id === normalizado.profissionalId) || null;
        const adicionaisUnicos = [...new Set(normalizado.adicionaisIds)];
        const adicionaisNomes = adicionaisUnicos
            .map(id => contexto.adicionais.find(item => item.id === id)?.nome)
            .filter(Boolean);

        const valorCentavos = CalculadoraDominio.calcularValorCentavos(normalizado, contexto.servicos, contexto.adicionais);
        const duracaoMinutos = CalculadoraDominio.calcularDuracaoMinutos(normalizado, contexto.servicos, contexto.adicionais);

        return {
            id: anterior ? anterior.id : gerarId('agd'),
            clienteId: normalizado.clienteId,
            clienteNome: normalizado.clienteNome,
            telefone: normalizado.telefone,
            servicoId: servico.id,
            servicoNome: servico.nome,
            categoriaProfissional: normalizado.categoriaProfissional,
            profissionalId: profissional ? profissional.id : null,
            profissionalNome: profissional ? profissional.nome : null,
            adicionaisIds: adicionaisUnicos,
            adicionaisNomes,
            quantidade: normalizado.quantidade,
            prioridade: normalizado.prioridade,
            modalidade: normalizado.modalidade,
            data: normalizado.data,
            horario: normalizado.horario,
            observacoes: normalizado.observacoes,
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
