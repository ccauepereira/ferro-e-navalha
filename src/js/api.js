/* ==========================================================================
   CAMADA DE PERSISTÊNCIA E COMUNICAÇÃO COM A API
   Padrões: Repository + Adapter (local para dev / HTTP pronto para Spring Boot).
   ========================================================================== */

function validarRegistroBasico(item) {
    return item !== null && typeof item === 'object' && typeof item.id === 'string' && item.id.length > 0;
}

class RepositorioArmazenamentoLocal {
    constructor(armazenamento, chave, dadosIniciais = null, validadorItem = validarRegistroBasico) {
        this.armazenamento = armazenamento;
        this.chave = chave;
        this.dadosIniciais = dadosIniciais;
        this.validadorItem = validadorItem;
    }

    async listar() {
        let bruto;
        try {
            bruto = this.armazenamento.getItem(this.chave);
        } catch {
            throw new ErroAplicacao('ARMAZENAMENTO', 'Não foi possível acessar o armazenamento local do navegador.', [], 503);
        }

        if (bruto === null) {
            if (this.dadosIniciais) {
                const copia = this.dadosIniciais.map(item => ({ ...item }));
                await this.gravarLista(copia);
                return copia;
            }
            return [];
        }

        let dados;
        try {
            dados = JSON.parse(bruto);
        } catch {
            throw new ErroAplicacao('ARMAZENAMENTO', `Os dados armazenados em "${this.chave}" estão corrompidos.`, [], 500);
        }

        if (!Array.isArray(dados) || dados.some(item => !this.validadorItem(item))) {
            throw new ErroAplicacao('ARMAZENAMENTO', `Formato inválido encontrado em "${this.chave}".`, [], 500);
        }
        return dados;
    }

    async buscarPorId(id) {
        const lista = await this.listar();
        return lista.find(item => item.id === id) || null;
    }

    async salvar(entidade) {
        const lista = await this.listar();
        const indice = lista.findIndex(item => item.id === entidade.id);
        if (indice < 0) {
            lista.push(entidade);
        } else {
            lista[indice] = entidade;
        }
        await this.gravarLista(lista);
        return entidade;
    }

    async atualizar(id, entidade, mensagemNaoEncontrado = 'Registro não encontrado.') {
        const lista = await this.listar();
        const indice = lista.findIndex(item => item.id === id);
        if (indice < 0) {
            throw new ErroAplicacao('NAO_ENCONTRADO', mensagemNaoEncontrado, [], 404);
        }
        const atualizado = { ...entidade, id };
        lista[indice] = atualizado;
        await this.gravarLista(lista);
        return atualizado;
    }

    async excluir(id, mensagemNaoEncontrado = 'Registro não encontrado.') {
        const lista = await this.listar();
        const indice = lista.findIndex(item => item.id === id);
        if (indice < 0) {
            throw new ErroAplicacao('NAO_ENCONTRADO', mensagemNaoEncontrado, [], 404);
        }
        lista.splice(indice, 1);
        await this.gravarLista(lista);
    }

    async gravarLista(lista) {
        try {
            this.armazenamento.setItem(this.chave, JSON.stringify(lista));
        } catch {
            throw new ErroAplicacao('ARMAZENAMENTO', 'Falha ao salvar dados localmente. Verifique espaço disponível ou permissões do navegador.', [], 507);
        }
    }
}

class RepositorioPreferencias {
    constructor(armazenamento, chaveTema) {
        this.armazenamento = armazenamento;
        this.chaveTema = chaveTema;
    }

    obterTema() {
        try {
            return this.armazenamento.getItem(this.chaveTema) === 'escuro' ? 'escuro' : 'claro';
        } catch {
            return 'claro';
        }
    }

    salvarTema(tema) {
        try {
            this.armazenamento.setItem(this.chaveTema, tema);
            return true;
        } catch {
            return false;
        }
    }
}

class AdaptadorApiLocal {
    constructor(armazenamento, chaves) {
        this.repoAgendamentos = new RepositorioArmazenamentoLocal(
            armazenamento,
            chaves.agendamentos,
            null,
            item => validarRegistroBasico(item) && typeof item.data === 'string' && typeof item.horario === 'string'
        );
        this.repoClientes = new RepositorioArmazenamentoLocal(
            armazenamento,
            chaves.clientes,
            null,
            item => validarRegistroBasico(item) && typeof item.nome === 'string'
        );
        this.repoServicos = new RepositorioArmazenamentoLocal(
            armazenamento,
            chaves.servicos,
            SERVICOS_INICIAIS,
            item => validarRegistroBasico(item) && typeof item.nome === 'string' && Number.isInteger(item.precoCentavos)
        );
        this.repoAdicionais = new RepositorioArmazenamentoLocal(
            armazenamento,
            chaves.adicionais,
            ADICIONAIS_INICIAIS,
            item => validarRegistroBasico(item) && typeof item.nome === 'string' && Number.isInteger(item.precoCentavos)
        );
        this.repoProfissionais = new RepositorioArmazenamentoLocal(
            armazenamento,
            chaves.profissionais,
            null,
            item => validarRegistroBasico(item) && typeof item.nome === 'string'
        );
        this.repoPagamentos = new RepositorioArmazenamentoLocal(
            armazenamento,
            chaves.pagamentos,
            null,
            item => validarRegistroBasico(item) && typeof item.agendamentoId === 'string' && Number.isInteger(item.valorCentavos)
        );
    }

    async listarAgendamentos(filtros = {}) {
        const lista = await this.repoAgendamentos.listar();
        const termo = normalizarTexto(filtros.busca);
        return lista.filter(item =>
            (!filtros.data || item.data === filtros.data) &&
            (!filtros.status || item.status === filtros.status) &&
            (!filtros.modalidade || item.modalidade === filtros.modalidade) &&
            (!filtros.profissionalId || item.profissionalId === filtros.profissionalId) &&
            (!termo || normalizarTexto(`${item.clienteNome} ${item.telefone || ''} ${item.servicoNome} ${item.profissionalNome || ''}`).includes(termo))
        );
    }

    async buscarAgendamento(id) {
        const item = await this.repoAgendamentos.buscarPorId(id);
        if (!item) {
            throw new ErroAplicacao('NAO_ENCONTRADO', 'Agendamento não encontrado.', [], 404);
        }
        return item;
    }

    criarAgendamento(item) { return this.repoAgendamentos.salvar(item); }
    atualizarAgendamento(id, item) { return this.repoAgendamentos.atualizar(id, item, 'Agendamento não encontrado.'); }
    excluirAgendamento(id) { return this.repoAgendamentos.excluir(id, 'Agendamento não encontrado.'); }

    async atualizarStatusAgendamento(id, status) {
        if (!pertenceA(STATUS_AGENDAMENTO, status)) {
            throw new ErroAplicacao('VALIDACAO', 'Situação de agendamento inválida.', [{ campo: 'status', mensagem: 'Valor inválido.' }], 400);
        }
        const atual = await this.repoAgendamentos.buscarPorId(id);
        if (!atual) {
            throw new ErroAplicacao('NAO_ENCONTRADO', 'Agendamento não encontrado.', [], 404);
        }
        return this.repoAgendamentos.atualizar(id, { ...atual, status, atualizadoEm: Date.now() }, 'Agendamento não encontrado.');
    }

    async listarClientes(filtros = {}) {
        const lista = await this.repoClientes.listar();
        const termo = normalizarTexto(filtros.busca);
        return termo
            ? lista.filter(c => normalizarTexto(`${c.nome} ${c.telefone} ${c.email || ''}`).includes(termo))
            : lista;
    }

    criarCliente(item) { return this.repoClientes.salvar(item); }
    atualizarCliente(id, item) { return this.repoClientes.atualizar(id, item, 'Cliente não encontrado.'); }
    excluirCliente(id) { return this.repoClientes.excluir(id, 'Cliente não encontrado.'); }

    async listarServicos(filtros = {}) {
        const lista = await this.repoServicos.listar();
        const termo = normalizarTexto(filtros.busca);
        const filtrarAtivo = filtros.ativo !== undefined && filtros.ativo !== null && filtros.ativo !== '';
        const ativoEsperado = filtros.ativo === true || filtros.ativo === 'true';
        return lista.filter(s =>
            (!filtrarAtivo || s.ativo === ativoEsperado) &&
            (!termo || normalizarTexto(`${s.nome} ${s.categoria}`).includes(termo))
        );
    }

    criarServico(item) { return this.repoServicos.salvar(item); }
    atualizarServico(id, item) { return this.repoServicos.atualizar(id, item, 'Serviço não encontrado.'); }

    async listarAdicionais(filtros = {}) {
        const lista = await this.repoAdicionais.listar();
        const filtrarAtivo = filtros.ativo !== undefined && filtros.ativo !== null && filtros.ativo !== '';
        const ativoEsperado = filtros.ativo === true || filtros.ativo === 'true';
        return filtrarAtivo ? lista.filter(a => a.ativo === ativoEsperado) : lista;
    }

    criarAdicional(item) { return this.repoAdicionais.salvar(item); }
    atualizarAdicional(id, item) { return this.repoAdicionais.atualizar(id, item, 'Adicional não encontrado.'); }

    async listarProfissionais(filtros = {}) {
        const lista = await this.repoProfissionais.listar();
        const filtrarAtivo = filtros.ativo !== undefined && filtros.ativo !== null && filtros.ativo !== '';
        const ativoEsperado = filtros.ativo === true || filtros.ativo === 'true';
        return filtrarAtivo ? lista.filter(p => p.ativo === ativoEsperado) : lista;
    }

    criarProfissional(item) { return this.repoProfissionais.salvar(item); }
    atualizarProfissional(id, item) { return this.repoProfissionais.atualizar(id, item, 'Profissional não encontrado.'); }
    excluirProfissional(id) { return this.repoProfissionais.excluir(id, 'Profissional não encontrado.'); }

    async listarPagamentos(filtros = {}) {
        const lista = await this.repoPagamentos.listar();
        return lista.filter(p => !filtros.formaPagamento || p.formaPagamento === filtros.formaPagamento);
    }

    criarPagamento(item) { return this.repoPagamentos.salvar(item); }
    excluirPagamento(id) { return this.repoPagamentos.excluir(id, 'Pagamento não encontrado.'); }

    async obterResumoFinanceiro(filtros = {}) {
        const [agendamentos, pagamentos] = await Promise.all([
            this.listarAgendamentos(),
            this.listarPagamentos()
        ]);
        const filtrados = agendamentos.filter(item =>
            (!filtros.dataInicio || item.data >= filtros.dataInicio) &&
            (!filtros.dataFim || item.data <= filtros.dataFim)
        );
        return CalculadoraDominio.calcularResumoFinanceiro(filtrados, pagamentos);
    }
}

// Serializadores DTO para o contrato REST: nunca enviam campos autoritativos do backend (id em POST, valorCentavos de agendamento/pagamento, status, timestamps).
const SerializadorDtoHttp = Object.freeze({
    agendamento(item) {
        return {
            clienteId: item.clienteId || null,
            clienteNome: item.clienteNome,
            telefone: item.telefone || '',
            servicoId: item.servicoId,
            categoriaProfissional: item.categoriaProfissional,
            profissionalId: item.profissionalId || null,
            adicionaisIds: Array.isArray(item.adicionaisIds) ? [...new Set(item.adicionaisIds)] : [],
            quantidade: item.quantidade,
            prioridade: item.prioridade,
            modalidade: item.modalidade,
            data: item.data,
            horario: item.horario,
            observacoes: item.observacoes || ''
        };
    },

    cliente(item) {
        return {
            nome: item.nome,
            telefone: item.telefone || '',
            email: item.email || '',
            observacoes: item.observacoes || ''
        };
    },

    servico(item, incluirAtivo = false) {
        const dto = {
            nome: item.nome,
            categoria: item.categoria,
            precoCentavos: item.precoCentavos,
            duracaoMinutos: item.duracaoMinutos
        };
        if (incluirAtivo) {
            dto.ativo = Boolean(item.ativo);
        }
        return dto;
    },

    adicional(item, incluirAtivo = false) {
        const dto = {
            nome: item.nome,
            precoCentavos: item.precoCentavos,
            duracaoMinutos: item.duracaoMinutos
        };
        if (incluirAtivo) {
            dto.ativo = Boolean(item.ativo);
        }
        return dto;
    },

    profissional(item, incluirAtivo = false) {
        const dto = {
            nome: item.nome,
            especialidade: item.especialidade || '',
            categoria: item.categoria,
            disponibilidade: item.disponibilidade || ''
        };
        if (incluirAtivo) {
            dto.ativo = Boolean(item.ativo);
        }
        return dto;
    },

    pagamento(item) {
        return {
            agendamentoId: item.agendamentoId,
            formaPagamento: item.formaPagamento
        };
    }
});

function montarQueryString(filtros = {}) {
    const params = new URLSearchParams();
    for (const [chave, valor] of Object.entries(filtros)) {
        if (valor !== undefined && valor !== null && valor !== '') {
            params.set(chave, String(valor));
        }
    }
    const query = params.toString();
    return query ? `?${query}` : '';
}

// Adapter HTTP pronto para Java 21 + Spring Boot. Nunca faz fallback silencioso para localStorage.
class AdaptadorApiHttp {
    constructor(baseUrl, timeoutMs = 10000, fetchFn = null) {
        this.baseUrl = baseUrl.replace(/\/$/, '');
        this.timeoutMs = timeoutMs;
        this.fetchFn = fetchFn || ((...args) => globalThis.fetch(...args));
    }

    async requisitar(metodo, caminho, corpo = null) {
        const controlador = new AbortController();
        const temporizador = setTimeout(() => controlador.abort(), this.timeoutMs);

        try {
            const resposta = await this.fetchFn(this.baseUrl + caminho, {
                method: metodo,
                headers: {
                    'Accept': 'application/json',
                    ...(corpo !== null ? { 'Content-Type': 'application/json' } : {})
                },
                body: corpo !== null ? JSON.stringify(corpo) : undefined,
                signal: controlador.signal
            });

            const texto = await resposta.text();
            let payload = null;
            let jsonValido = true;

            if (texto) {
                try {
                    payload = JSON.parse(texto);
                } catch {
                    jsonValido = false;
                }
            }

            if (!resposta.ok) {
                const mensagem = (jsonValido && payload?.mensagem)
                    ? payload.mensagem
                    : `Erro HTTP ${resposta.status} ao comunicar com o servidor.`;
                const detalhes = (jsonValido && Array.isArray(payload?.detalhes)) ? payload.detalhes : [];
                const codigo = (jsonValido && payload?.codigo) ? payload.codigo : 'ERRO_HTTP';
                throw new ErroAplicacao(codigo, mensagem, detalhes, resposta.status);
            }

            if (texto && !jsonValido) {
                throw new ErroAplicacao('RESPOSTA_INVALIDA', 'Resposta inválida recebida do servidor.', [], resposta.status);
            }

            return payload;
        } catch (erro) {
            if (erro instanceof ErroAplicacao) {
                throw erro;
            }
            if (erro && (erro.name === 'AbortError' || erro.name === 'TimeoutError')) {
                throw new ErroAplicacao('TIMEOUT', 'O servidor demorou além do limite esperado para responder.', [], 504);
            }
            throw new ErroAplicacao('REDE', 'Servidor indisponível. Verifique a conexão com a API.', [], 503);
        } finally {
            clearTimeout(temporizador);
        }
    }

    listarAgendamentos(filtros = {}) { return this.requisitar('GET', `/agendamentos${montarQueryString(filtros)}`); }
    buscarAgendamento(id) { return this.requisitar('GET', `/agendamentos/${encodeURIComponent(id)}`); }
    criarAgendamento(item) { return this.requisitar('POST', '/agendamentos', SerializadorDtoHttp.agendamento(item)); }
    atualizarAgendamento(id, item) { return this.requisitar('PUT', `/agendamentos/${encodeURIComponent(id)}`, SerializadorDtoHttp.agendamento(item)); }
    excluirAgendamento(id) { return this.requisitar('DELETE', `/agendamentos/${encodeURIComponent(id)}`); }
    atualizarStatusAgendamento(id, status) { return this.requisitar('PATCH', `/agendamentos/${encodeURIComponent(id)}/status`, { status }); }

    listarClientes(filtros = {}) { return this.requisitar('GET', `/clientes${montarQueryString(filtros)}`); }
    criarCliente(item) { return this.requisitar('POST', '/clientes', SerializadorDtoHttp.cliente(item)); }
    atualizarCliente(id, item) { return this.requisitar('PUT', `/clientes/${encodeURIComponent(id)}`, SerializadorDtoHttp.cliente(item)); }
    excluirCliente(id) { return this.requisitar('DELETE', `/clientes/${encodeURIComponent(id)}`); }

    listarServicos(filtros = {}) { return this.requisitar('GET', `/servicos${montarQueryString(filtros)}`); }
    criarServico(item) { return this.requisitar('POST', '/servicos', SerializadorDtoHttp.servico(item, false)); }
    atualizarServico(id, item) { return this.requisitar('PUT', `/servicos/${encodeURIComponent(id)}`, SerializadorDtoHttp.servico(item, true)); }

    listarAdicionais(filtros = {}) { return this.requisitar('GET', `/adicionais${montarQueryString(filtros)}`); }
    criarAdicional(item) { return this.requisitar('POST', '/adicionais', SerializadorDtoHttp.adicional(item, false)); }
    atualizarAdicional(id, item) { return this.requisitar('PUT', `/adicionais/${encodeURIComponent(id)}`, SerializadorDtoHttp.adicional(item, true)); }

    listarProfissionais(filtros = {}) { return this.requisitar('GET', `/profissionais${montarQueryString(filtros)}`); }
    criarProfissional(item) { return this.requisitar('POST', '/profissionais', SerializadorDtoHttp.profissional(item, false)); }
    atualizarProfissional(id, item) { return this.requisitar('PUT', `/profissionais/${encodeURIComponent(id)}`, SerializadorDtoHttp.profissional(item, true)); }
    excluirProfissional(id) { return this.requisitar('DELETE', `/profissionais/${encodeURIComponent(id)}`); }

    listarPagamentos(filtros = {}) { return this.requisitar('GET', `/pagamentos${montarQueryString(filtros)}`); }
    criarPagamento(item) { return this.requisitar('POST', '/pagamentos', SerializadorDtoHttp.pagamento(item)); }
    excluirPagamento(id) { return this.requisitar('DELETE', `/pagamentos/${encodeURIComponent(id)}`); }

    obterResumoFinanceiro(filtros = {}) {
        return this.requisitar('GET', `/financeiro/resumo${montarQueryString(filtros)}`);
    }
}

function obterArmazenamentoSeguro() {
    try {
        return globalThis.localStorage;
    } catch {
        return {
            getItem() { throw new Error('Acesso ao armazenamento local bloqueado.'); },
            setItem() { throw new Error('Acesso ao armazenamento local bloqueado.'); }
        };
    }
}

function criarAdaptadorApi(config) {
    if (config.modoApi === 'http') {
        return new AdaptadorApiHttp(config.apiBaseUrl, config.timeoutMs);
    }
    return new AdaptadorApiLocal(obterArmazenamentoSeguro(), config.chavesArmazenamento);
}
