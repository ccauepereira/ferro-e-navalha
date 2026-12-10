// GERADO AUTOMATICAMENTE A PARTIR DE src/js/ POR scripts/build.mjs — NÃO EDITAR MANUALMENTE
(function () {
    'use strict';

    /* --- src/js/configuracao.js --- */
    /* ==========================================================================
       CONFIGURAÇÃO CENTRALIZADA, ENUMS, CATÁLOGOS INICIAIS E ERROS DE DOMÍNIO
       Todos os valores monetários são representados em centavos inteiros.
       ========================================================================== */

    const CONFIGURACAO = Object.freeze({
        modoApi: 'http', // 'local' para desenvolvimento isolado; nunca há fallback em modo HTTP
        apiBaseUrl: '/api',
        timeoutMs: 10000,
        atrasoRevogacaoBlobMs: 1000,
        expediente: Object.freeze({
            aberturaHora: '09:00',
            fechamentoHora: '21:00',
            aberturaMinutos: 9 * 60,
            fechamentoMinutos: 21 * 60,
            intervaloGradeMinutos: 30,
            duracaoPadraoMinutos: 30
        }),
        limites: Object.freeze({
            nomeMax: 100,
            telefoneMax: 24,
            emailMax: 120,
            observacoesMax: 500,
            observacoesClienteMax: 200,
            especialidadeMax: 100,
            disponibilidadeMax: 100,
            vagasMin: 1,
            vagasMax: 5,
            prioridadeMin: 0,
            prioridadeMax: 5,
            duracaoMinServico: 5,
            duracaoMaxServico: 480,
            duracaoMaxAdicional: 180,
            proximosInicioMax: 6
        }),
        chavesArmazenamento: Object.freeze({
            agendamentos: 'fn-v3-agendamentos',
            clientes: 'fn-v3-clientes',
            servicos: 'fn-v3-servicos',
            adicionais: 'fn-v3-adicionais',
            profissionais: 'fn-v3-profissionais',
            pagamentos: 'fn-v3-pagamentos',
            tema: 'fn-v3-tema'
        })
    });

    const CATEGORIAS_PROFISSIONAL = Object.freeze({
        JUNIOR: Object.freeze({ codigo: 'JUNIOR', rotulo: 'Júnior', adicionalCentavos: 0 }),
        SENIOR: Object.freeze({ codigo: 'SENIOR', rotulo: 'Sênior', adicionalCentavos: 1000 }),
        MASTER: Object.freeze({ codigo: 'MASTER', rotulo: 'Master', adicionalCentavos: 2500 })
    });

    const MODALIDADES = Object.freeze({
        BARBEARIA: 'Na barbearia',
        DOMICILIO: 'Em domicílio'
    });

    const STATUS_AGENDAMENTO = Object.freeze({
        AGENDADO: 'Agendado',
        ATENDIDO: 'Atendido',
        CANCELADO: 'Cancelado'
    });

    const FORMAS_PAGAMENTO = Object.freeze({
        PIX: 'Pix',
        DINHEIRO: 'Dinheiro',
        CARTAO_CREDITO: 'Cartão de crédito',
        CARTAO_DEBITO: 'Cartão de débito'
    });

    const CATEGORIAS_SERVICO = Object.freeze([
        'Corte', 'Barba', 'Combo', 'Química', 'Pacote', 'Outro'
    ]);

    const SERVICOS_INICIAIS = Object.freeze([
        Object.freeze({ id: 'SOCIAL', nome: 'Corte Social', categoria: 'Corte', precoCentavos: 4000, duracaoMinutos: 30, ativo: true }),
        Object.freeze({ id: 'DEGRADE', nome: 'Degradê Navalhado', categoria: 'Corte', precoCentavos: 5500, duracaoMinutos: 45, ativo: true }),
        Object.freeze({ id: 'BARBA', nome: 'Barba Terapia (Toalha Quente)', categoria: 'Barba', precoCentavos: 4500, duracaoMinutos: 30, ativo: true }),
        Object.freeze({ id: 'COMBO', nome: 'Combo Corte + Barba', categoria: 'Combo', precoCentavos: 8500, duracaoMinutos: 60, ativo: true }),
        Object.freeze({ id: 'PLATINADO', nome: 'Platinado & Corte', categoria: 'Química', precoCentavos: 12000, duracaoMinutos: 120, ativo: true }),
        Object.freeze({ id: 'NOIVO', nome: 'Pacote Dia do Noivo', categoria: 'Pacote', precoCentavos: 18000, duracaoMinutos: 180, ativo: true })
    ]);

    const ADICIONAIS_INICIAIS = Object.freeze([
        Object.freeze({ id: 'SOBRANCELHA', nome: 'Sobrancelha na Navalha', precoCentavos: 1500, duracaoMinutos: 10, ativo: true }),
        Object.freeze({ id: 'HIDRATACAO', nome: 'Hidratação Capilar', precoCentavos: 2500, duracaoMinutos: 20, ativo: true }),
        Object.freeze({ id: 'PELE', nome: 'Limpeza de Pele Express', precoCentavos: 3000, duracaoMinutos: 20, ativo: true }),
        Object.freeze({ id: 'PIGMENTACAO', nome: 'Pigmentação de Barba', precoCentavos: 2000, duracaoMinutos: 15, ativo: true }),
        Object.freeze({ id: 'MASSAGEM', nome: 'Massagem Facial', precoCentavos: 1800, duracaoMinutos: 15, ativo: true }),
        Object.freeze({ id: 'CAFE', nome: 'Café Espresso', precoCentavos: 0, duracaoMinutos: 0, ativo: true })
    ]);

    class ErroAplicacao extends Error {
        constructor(codigo, mensagem, detalhes = [], statusHttp = 400) {
            super(mensagem);
            this.name = 'ErroAplicacao';
            this.codigo = codigo;
            this.detalhes = detalhes;
            this.statusHttp = statusHttp;
        }
    }

    /* --- src/js/utilitarios.js --- */
    /* ==========================================================================
       UTILITÁRIOS PUROS, FORMATAÇÃO E CRIAÇÃO SEGURA DE ELEMENTOS DOM
       Evoluído de src/js/utilitarios.js (preservando formatarMoeda e criarElemento).
       ========================================================================== */

    const formatadorMoeda = new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    });

    // Recebe valor em centavos inteiros para evitar erro de ponto flutuante.
    function formatarMoeda(centavos) {
        const seguro = Number.isFinite(centavos) ? centavos : 0;
        return formatadorMoeda.format(seguro / 100);
    }

    // Cria elemento textual seguro usando textContent (jamais interpreta texto do usuário como HTML).
    function criarElemento(tipoElemento, texto, classe = '') {
        const elemento = document.createElement(tipoElemento);
        if (texto !== undefined && texto !== null) {
            elemento.textContent = String(texto);
        }
        if (classe) {
            elemento.className = classe;
        }
        return elemento;
    }

    function criarBotaoAcao(acao, rotulo, id, classe = '') {
        const botao = criarElemento('button', rotulo, classe ? `botao ${classe}` : 'botao');
        botao.type = 'button';
        botao.dataset.acao = acao;
        if (id !== undefined && id !== null) {
            botao.dataset.id = id;
        }
        return botao;
    }

    function obterPorId(id) {
        return document.getElementById(id);
    }

    function reaisParaCentavos(valorTexto) {
        const normalizado = String(valorTexto ?? '').trim().replace(',', '.');
        if (normalizado === '') {
            return NaN;
        }
        const numero = Number(normalizado);
        if (!Number.isFinite(numero)) {
            return NaN;
        }
        return Math.round(numero * 100);
    }

    function centavosParaInput(centavos) {
        const seguro = Number.isFinite(centavos) ? centavos : 0;
        return (seguro / 100).toFixed(2);
    }

    function hojeISO() {
        const agora = new Date();
        const ano = agora.getFullYear();
        const mes = String(agora.getMonth() + 1).padStart(2, '0');
        const dia = String(agora.getDate()).padStart(2, '0');
        return `${ano}-${mes}-${dia}`;
    }

    function horaAtualHHMM() {
        const agora = new Date();
        const horas = String(agora.getHours()).padStart(2, '0');
        const minutos = String(agora.getMinutes()).padStart(2, '0');
        return `${horas}:${minutos}`;
    }

    function formatarDataBR(dataIso) {
        if (!dataIso || !/^\d{4}-\d{2}-\d{2}$/.test(dataIso)) {
            return '';
        }
        return dataIso.split('-').reverse().join('/');
    }

    function normalizarTexto(texto) {
        return String(texto ?? '')
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .toLowerCase()
            .trim();
    }

    function horaParaMinutos(horario) {
        const texto = String(horario ?? '');
        if (!/^\d{2}:\d{2}$/.test(texto)) {
            return NaN;
        }
        const horas = Number(texto.slice(0, 2));
        const minutos = Number(texto.slice(3, 5));
        if (horas > 23 || minutos > 59) {
            return NaN;
        }
        return horas * 60 + minutos;
    }

    function minutosParaHora(totalMinutos) {
        const horas = String(Math.floor(totalMinutos / 60)).padStart(2, '0');
        const minutos = String(totalMinutos % 60).padStart(2, '0');
        return `${horas}:${minutos}`;
    }

    function pertenceA(objeto, chave) {
        return Object.prototype.hasOwnProperty.call(objeto, chave);
    }

    function gerarId(prefixo = 'reg') {
        if (globalThis.crypto && typeof globalThis.crypto.randomUUID === 'function') {
            return globalThis.crypto.randomUUID();
        }
        return `${prefixo}-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    }

    // Protege exportações CSV contra injeção de fórmulas em planilhas.
    function escaparCampoCsv(valor) {
        let texto = String(valor ?? '');
        if (/^\s*[=+\-@\t\r]/.test(texto)) {
            texto = "'" + texto;
        }
        return '"' + texto.replaceAll('"', '""') + '"';
    }

    function baixarCsv(nomeArquivo, cabecalho, linhas) {
        const conteudo = [cabecalho, ...linhas]
            .map(linha => linha.map(escaparCampoCsv).join(';'))
            .join('\r\n');
        const blob = new Blob(['\ufeff' + conteudo], { type: 'text/csv;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = nomeArquivo;
        document.body.append(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), CONFIGURACAO.atrasoRevogacaoBlobMs);
    }

    function preencherOpcoesSelect(select, itens, mapearOpcao, valorPreferido = select.value) {
        while (select.options.length > 1) {
            select.remove(1);
        }
        for (const item of itens) {
            const { valor, rotulo, dataset } = mapearOpcao(item);
            const opcao = criarElemento('option', rotulo);
            opcao.value = valor;
            if (dataset) {
                for (const [chave, dado] of Object.entries(dataset)) {
                    opcao.dataset[chave] = dado;
                }
            }
            select.append(opcao);
        }
        select.value = [...select.options].some(o => o.value === valorPreferido) ? valorPreferido : '';
    }

    function preencherListaSimples(containerId, linhas, mensagemVazia) {
        const container = obterPorId(containerId);
        if (linhas.length === 0) {
            container.replaceChildren(criarElemento('p', mensagemVazia, 'aviso-local'));
            return;
        }
        container.replaceChildren(...linhas);
    }

    /* --- src/js/calculos.js --- */
    /* ==========================================================================
       CÁLCULOS DE DOMÍNIO (Funções puras sem acesso ao DOM, em centavos inteiros)
       Refatorado de src/js/calculos.js (evoluindo calcularSubtotal para barbearia).
       ========================================================================== */

    function calcularSubtotal(precoServicoCentavos, adicionalProfissionalCentavos, somaAdicionaisCentavos, quantidade) {
        const valores = [precoServicoCentavos, adicionalProfissionalCentavos, somaAdicionaisCentavos, quantidade];
        for (const valor of valores) {
            if (!Number.isInteger(valor)) {
                return 0;
            }
        }
        if (precoServicoCentavos < 0 || adicionalProfissionalCentavos < 0 || somaAdicionaisCentavos < 0) {
            return 0;
        }
        if (quantidade < CONFIGURACAO.limites.vagasMin || quantidade > CONFIGURACAO.limites.vagasMax) {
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

    /* --- src/js/validacao.js --- */
    /* ==========================================================================
       VALIDAÇÃO DE DOMÍNIO E EXIBIÇÃO ACESSÍVEL DE ERROS
       Refatorado de src/js/validacao.js (mantendo padrão ARIA e lista de problemas).
       ========================================================================== */

    function validarDadosClienteAgendamento(dados, limites, erros) {
        const clienteNome = String(dados.clienteNome ?? '').trim();
        const telefone = String(dados.telefone ?? '').trim();

        if (!clienteNome || clienteNome.length > limites.nomeMax) {
            erros.push({ campo: 'nome', mensagem: `Informe o nome do cliente (até ${limites.nomeMax} caracteres).` });
        }
        if (telefone.length > limites.telefoneMax) {
            erros.push({ campo: 'telefone', mensagem: 'O telefone excede o limite permitido.' });
        }
    }

    function validarServicoEProfissionalAgendamento(dados, contexto, anterior, erros) {
        const { servicos, adicionais, profissionais, clientes } = contexto;
        if (dados.clienteId && Array.isArray(clientes) && !clientes.some(item => item.id === dados.clienteId)) {
            erros.push({ campo: 'cliente-cadastrado', mensagem: 'O cliente selecionado não foi encontrado.' });
        }

        const servico = servicos.find(item => item.id === dados.servicoId);

        if (!servico) {
            erros.push({ campo: 'servico', mensagem: 'Selecione um serviço principal.' });
        } else if (!servico.ativo && (!anterior || anterior.servicoId !== servico.id)) {
            erros.push({ campo: 'servico', mensagem: 'O serviço escolhido está inativo.' });
        }

        if (!pertenceA(CATEGORIAS_PROFISSIONAL, dados.categoriaProfissional)) {
            erros.push({ campo: 'grupo-profissional', mensagem: 'Selecione a categoria do profissional.' });
        }

        if (dados.profissionalId) {
            const profissional = profissionais.find(item => item.id === dados.profissionalId);
            if (!profissional) {
                erros.push({ campo: 'barbeiro', mensagem: 'O profissional selecionado não foi encontrado.' });
            } else {
                if (!profissional.ativo && (!anterior || anterior.profissionalId !== profissional.id)) {
                    erros.push({ campo: 'barbeiro', mensagem: 'O profissional selecionado está inativo.' });
                }
                if (dados.categoriaProfissional && profissional.categoria !== dados.categoriaProfissional) {
                    erros.push({ campo: 'barbeiro', mensagem: 'A categoria selecionada não corresponde ao profissional escolhido.' });
                }
            }
        }

        if (!Array.isArray(dados.adicionaisIds)) {
            erros.push({ campo: 'grupo-adicionais', mensagem: 'Lista de cuidados extras inválida.' });
        } else {
            for (const idExtra of dados.adicionaisIds) {
                const extra = adicionais.find(item => item.id === idExtra);
                const jaEstavaNoAnterior = anterior && anterior.adicionaisIds.includes(idExtra);
                if (!extra || (!extra.ativo && !jaEstavaNoAnterior)) {
                    erros.push({ campo: 'grupo-adicionais', mensagem: 'Há cuidados extras indisponíveis ou inativos.' });
                    break;
                }
            }
        }
    }

    function validarHorarioEModalidadeAgendamento(dados, contexto, anterior, erros) {
        const { limites, expediente } = CONFIGURACAO;
        const servicoValido = contexto.servicos.some(item => item.id === dados.servicoId);
        const observacoes = String(dados.observacoes ?? '').trim();

        if (!Number.isInteger(dados.quantidade) || dados.quantidade < limites.vagasMin || dados.quantidade > limites.vagasMax) {
            erros.push({ campo: 'quantidade', mensagem: `Informe de ${limites.vagasMin} a ${limites.vagasMax} vagas.` });
        }
        if (!Number.isInteger(dados.prioridade) || dados.prioridade < limites.prioridadeMin || dados.prioridade > limites.prioridadeMax) {
            erros.push({ campo: 'prioridade', mensagem: `A prioridade deve estar entre ${limites.prioridadeMin} e ${limites.prioridadeMax}.` });
        }
        if (!pertenceA(MODALIDADES, dados.modalidade)) {
            erros.push({ campo: 'grupo-modalidade', mensagem: 'Selecione a modalidade do atendimento.' });
        }

        if (!ValidadorDominio.validarDataISO(dados.data)) {
            erros.push({ campo: 'data', mensagem: 'Informe uma data válida.' });
        } else if (dados.data < hojeISO() && (!anterior || anterior.data !== dados.data)) {
            erros.push({ campo: 'data', mensagem: 'Escolha uma data a partir de hoje.' });
        }

        const inicioMinutos = horaParaMinutos(dados.horario);
        if (Number.isNaN(inicioMinutos) || inicioMinutos < expediente.aberturaMinutos || inicioMinutos >= expediente.fechamentoMinutos) {
            erros.push({ campo: 'horario', mensagem: `Informe um horário dentro do expediente (${expediente.aberturaHora} às ${expediente.fechamentoHora}).` });
        } else if (servicoValido && Number.isInteger(dados.quantidade) && dados.quantidade >= limites.vagasMin) {
            const duracao = CalculadoraDominio.calcularDuracaoMinutos(dados, contexto.servicos, contexto.adicionais);
            if (inicioMinutos + duracao > expediente.fechamentoMinutos) {
                erros.push({ campo: 'horario', mensagem: `O atendimento ultrapassa o encerramento do expediente às ${expediente.fechamentoHora}.` });
            }
        }

        if (observacoes.length > limites.observacoesMax) {
            erros.push({ campo: 'observacoes', mensagem: `As observações excedem ${limites.observacoesMax} caracteres.` });
        }
    }

    const ValidadorDominio = Object.freeze({
        validarDataISO(dataTexto) {
            if (!/^\d{4}-\d{2}-\d{2}$/.test(String(dataTexto ?? ''))) {
                return false;
            }
            const data = new Date(dataTexto + 'T12:00:00Z');
            return !Number.isNaN(data.getTime()) && data.toISOString().slice(0, 10) === dataTexto;
        },

        validarAgendamento(dados, contexto, anterior = null) {
            const erros = [];
            validarDadosClienteAgendamento(dados, CONFIGURACAO.limites, erros);
            validarServicoEProfissionalAgendamento(dados, contexto, anterior, erros);
            validarHorarioEModalidadeAgendamento(dados, contexto, anterior, erros);

            if (erros.length > 0) {
                throw new ErroAplicacao('VALIDACAO', erros[0].mensagem, erros, 400);
            }
        },

        validarDisponibilidade(agendamento, agendamentosExistentes) {
            if (agendamento.status === 'CANCELADO') {
                return;
            }
            const inicio = horaParaMinutos(agendamento.horario);
            const fim = inicio + agendamento.duracaoMinutos;

            if (inicio < CONFIGURACAO.expediente.aberturaMinutos || fim > CONFIGURACAO.expediente.fechamentoMinutos) {
                throw new ErroAplicacao(
                    'FORA_EXPEDIENTE',
                    `O atendimento deve ocorrer integralmente entre ${CONFIGURACAO.expediente.aberturaHora} e ${CONFIGURACAO.expediente.fechamentoHora}.`,
                    [{ campo: 'horario', mensagem: 'Horário fora do expediente da barbearia.' }],
                    409
                );
            }

            const conflito = agendamentosExistentes.find(outro => {
                if (outro.id === agendamento.id || outro.status === 'CANCELADO' || outro.data !== agendamento.data) {
                    return false;
                }
                const inicioOutro = horaParaMinutos(outro.horario);
                const fimOutro = inicioOutro + (outro.duracaoMinutos || CONFIGURACAO.expediente.duracaoPadraoMinutos);
                const sobreposto = inicio < fimOutro && inicioOutro < fim;
                if (!sobreposto) {
                    return false;
                }
                if (agendamento.profissionalId && outro.profissionalId) {
                    return agendamento.profissionalId === outro.profissionalId;
                }
                return !agendamento.profissionalId && !outro.profissionalId;
            });

            if (conflito) {
                const duracaoConflito = conflito.duracaoMinutos || CONFIGURACAO.expediente.duracaoPadraoMinutos;
                const terminoConflito = minutosParaHora(horaParaMinutos(conflito.horario) + duracaoConflito);
                const mensagem = agendamento.profissionalId
                    ? `Conflito de horário: o profissional selecionado já possui atendimento das ${conflito.horario} às ${terminoConflito}.`
                    : `Conflito de horário: já existe atendimento sem profissional definido às ${conflito.horario}. Selecione outro horário ou atribua um profissional livre.`;
                throw new ErroAplicacao('CONFLITO_HORARIO', mensagem, [{ campo: 'horario', mensagem }], 409);
            }
        },

        validarCliente(dados) {
            const erros = [];
            const nome = String(dados.nome ?? '').trim();
            const telefone = String(dados.telefone ?? '').trim();
            const email = String(dados.email ?? '').trim();
            const observacoes = String(dados.observacoes ?? '').trim();

            if (!nome || nome.length > CONFIGURACAO.limites.nomeMax) {
                erros.push({ campo: 'cliente-nome', mensagem: 'Informe o nome do cliente.' });
            }
            if (telefone.length > CONFIGURACAO.limites.telefoneMax) {
                erros.push({ campo: 'cliente-telefone', mensagem: 'Telefone excede o limite permitido.' });
            }
            if (email && (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > CONFIGURACAO.limites.emailMax)) {
                erros.push({ campo: 'cliente-email', mensagem: 'Informe um e-mail válido.' });
            }
            if (observacoes.length > CONFIGURACAO.limites.observacoesClienteMax) {
                erros.push({ campo: 'cliente-observacoes', mensagem: `As observações excedem ${CONFIGURACAO.limites.observacoesClienteMax} caracteres.` });
            }
            if (erros.length > 0) {
                throw new ErroAplicacao('VALIDACAO', erros[0].mensagem, erros, 400);
            }
        },

        validarServico(dados) {
            const erros = [];
            const nome = String(dados.nome ?? '').trim();
            if (!nome || nome.length > CONFIGURACAO.limites.nomeMax) {
                erros.push({ campo: 'servico-nome', mensagem: 'Informe o nome do serviço.' });
            }
            if (!CATEGORIAS_SERVICO.includes(dados.categoria)) {
                erros.push({ campo: 'servico-categoria', mensagem: 'Selecione uma categoria válida.' });
            }
            if (!Number.isInteger(dados.precoCentavos) || dados.precoCentavos < 0) {
                erros.push({ campo: 'servico-preco', mensagem: 'Informe um preço válido (maior ou igual a zero).' });
            }
            if (!Number.isInteger(dados.duracaoMinutos) || dados.duracaoMinutos < CONFIGURACAO.limites.duracaoMinServico || dados.duracaoMinutos > CONFIGURACAO.limites.duracaoMaxServico) {
                erros.push({ campo: 'servico-duracao', mensagem: `Informe a duração entre ${CONFIGURACAO.limites.duracaoMinServico} e ${CONFIGURACAO.limites.duracaoMaxServico} minutos.` });
            }
            if (erros.length > 0) {
                throw new ErroAplicacao('VALIDACAO', erros[0].mensagem, erros, 400);
            }
        },

        validarAdicional(dados) {
            const erros = [];
            const nome = String(dados.nome ?? '').trim();
            if (!nome || nome.length > CONFIGURACAO.limites.nomeMax) {
                erros.push({ campo: 'adicional-nome', mensagem: 'Informe o nome do adicional.' });
            }
            if (!Number.isInteger(dados.precoCentavos) || dados.precoCentavos < 0) {
                erros.push({ campo: 'adicional-preco', mensagem: 'Informe um preço válido para o adicional.' });
            }
            if (!Number.isInteger(dados.duracaoMinutos) || dados.duracaoMinutos < 0 || dados.duracaoMinutos > CONFIGURACAO.limites.duracaoMaxAdicional) {
                erros.push({ campo: 'adicional-duracao', mensagem: `Informe a duração entre 0 e ${CONFIGURACAO.limites.duracaoMaxAdicional} minutos.` });
            }
            if (erros.length > 0) {
                throw new ErroAplicacao('VALIDACAO', erros[0].mensagem, erros, 400);
            }
        },

        validarProfissional(dados) {
            const erros = [];
            const nome = String(dados.nome ?? '').trim();
            const especialidade = String(dados.especialidade ?? '').trim();
            const disponibilidade = String(dados.disponibilidade ?? '').trim();

            if (!nome || nome.length > CONFIGURACAO.limites.nomeMax) {
                erros.push({ campo: 'equipe-nome', mensagem: 'Informe o nome do profissional.' });
            }
            if (!pertenceA(CATEGORIAS_PROFISSIONAL, dados.categoria)) {
                erros.push({ campo: 'equipe-categoria', mensagem: 'Selecione uma categoria válida.' });
            }
            if (especialidade.length > CONFIGURACAO.limites.especialidadeMax) {
                erros.push({ campo: 'equipe-especialidade', mensagem: `A especialidade excede ${CONFIGURACAO.limites.especialidadeMax} caracteres.` });
            }
            if (disponibilidade.length > CONFIGURACAO.limites.disponibilidadeMax) {
                erros.push({ campo: 'equipe-disponibilidade', mensagem: `A disponibilidade excede ${CONFIGURACAO.limites.disponibilidadeMax} caracteres.` });
            }
            if (erros.length > 0) {
                throw new ErroAplicacao('VALIDACAO', erros[0].mensagem, erros, 400);
            }
        },

        validarPagamento(dados) {
            if (!dados.agendamentoId) {
                throw new ErroAplicacao('VALIDACAO', 'Agendamento não informado para pagamento.', [], 400);
            }
            if (!pertenceA(FORMAS_PAGAMENTO, dados.formaPagamento)) {
                throw new ErroAplicacao('VALIDACAO', 'Selecione uma forma de pagamento válida.', [], 400);
            }
            if (!Number.isInteger(dados.valorCentavos) || dados.valorCentavos < 0) {
                throw new ErroAplicacao('VALIDACAO', 'Valor de pagamento inválido.', [], 400);
            }
        }
    });

    // Evolução direta de limparErros / exibirErros da base do Ariel (ARIA + foco acessível).
    function limparErrosFormulario(containerId, formElement) {
        const container = obterPorId(containerId);
        if (container) {
            container.replaceChildren();
            container.hidden = true;
        }
        if (formElement) {
            for (const campo of formElement.querySelectorAll('.campo-invalido')) {
                campo.classList.remove('campo-invalido');
                campo.classList.remove('erro');
                campo.removeAttribute('aria-invalid');
                campo.removeAttribute('aria-describedby');
            }
        }
    }

    function exibirErrosFormulario(containerId, problemas, formElement) {
        limparErrosFormulario(containerId, formElement);
        if (!problemas || problemas.length === 0) {
            return;
        }

        const container = obterPorId(containerId);
        if (!container) {
            return;
        }
        container.hidden = false;
        let primeiroElemento = null;

        for (const problema of problemas) {
            const paragrafo = criarElemento('p', problema.mensagem);
            if (problema.campo) {
                paragrafo.id = `erro-${containerId}-${problema.campo}`;
            }
            container.append(paragrafo);

            if (problema.campo) {
                const alvo = obterPorId(problema.campo);
                if (alvo) {
                    alvo.classList.add('campo-invalido');
                    alvo.classList.add('erro');
                    alvo.setAttribute('aria-invalid', 'true');
                    if (paragrafo.id) {
                        alvo.setAttribute('aria-describedby', paragrafo.id);
                    }
                    if (!primeiroElemento) {
                        primeiroElemento = alvo.matches('input, select, textarea')
                            ? alvo
                            : alvo.querySelector('input, select, textarea');
                    }
                }
            }
        }

        if (primeiroElemento && typeof primeiroElemento.focus === 'function') {
            primeiroElemento.focus();
        }
    }

    /* --- src/js/fabricas.js --- */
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

    /* --- src/js/api.js --- */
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

    /* --- src/js/servicos.js --- */
    /* ==========================================================================
       ESTRATÉGIAS DE ORDENAÇÃO (Strategy) E SERVICE LAYER + FACADE (FachadaBarbearia)
       Coordena regras de negócio e integridade referencial com injeção de dependência.
       ========================================================================== */

    const ESTRATEGIAS_ORDENACAO = Object.freeze({
        horario: (a, b) => (a.data + a.horario).localeCompare(b.data + b.horario),
        recente: (a, b) => b.criadoEm - a.criadoEm,
        valor: (a, b) => b.valorCentavos - a.valorCentavos,
        nome: (a, b) => a.clienteNome.localeCompare(b.clienteNome, 'pt-BR'),
        prioridade: (a, b) => b.prioridade - a.prioridade || (a.data + a.horario).localeCompare(b.data + b.horario)
    });

    function filtrarEOrdenarAgendamentos(agendamentos, filtros) {
        const termo = normalizarTexto(filtros.busca);
        const comparador = ESTRATEGIAS_ORDENACAO[filtros.ordem] || ESTRATEGIAS_ORDENACAO.horario;

        return agendamentos
            .filter(item => {
                if (termo) {
                    const alvo = normalizarTexto(`${item.clienteNome} ${item.telefone} ${item.servicoNome} ${item.profissionalNome || ''}`);
                    if (!alvo.includes(termo)) {
                        return false;
                    }
                }
                if (filtros.profissionalId && item.profissionalId !== filtros.profissionalId) {
                    return false;
                }
                if (filtros.modalidade && item.modalidade !== filtros.modalidade) {
                    return false;
                }
                if (filtros.status && item.status !== filtros.status) {
                    return false;
                }
                if (filtros.data && item.data !== filtros.data) {
                    return false;
                }
                return true;
            })
            .slice()
            .sort(comparador);
    }

    class FachadaBarbearia {
        constructor(adaptadorApi) {
            this.api = adaptadorApi;
            this.estado = {
                agendamentos: [],
                clientes: [],
                servicos: [],
                adicionais: [],
                profissionais: [],
                pagamentos: []
            };
        }

        async carregarTudo() {
            const [agendamentos, clientes, servicos, adicionais, profissionais, pagamentos] = await Promise.all([
                this.api.listarAgendamentos(),
                this.api.listarClientes(),
                this.api.listarServicos(),
                this.api.listarAdicionais(),
                this.api.listarProfissionais(),
                this.api.listarPagamentos()
            ]);
            this.estado = { agendamentos, clientes, servicos, adicionais, profissionais, pagamentos };
            return this.estado;
        }

        obterEstado() {
            return this.estado;
        }

        obterPagamentoDoAgendamento(agendamentoId) {
            return this.estado.pagamentos.find(item => item.agendamentoId === agendamentoId) || null;
        }

        buscarAgendamento(id) {
            return this.api.buscarAgendamento(id);
        }

        obterResumoFinanceiro(filtros = {}) {
            return this.api.obterResumoFinanceiro(filtros);
        }

        async salvarAgendamento(dadosFormulario, idEdicao = null) {
            let anterior = null;
            if (idEdicao) {
                anterior = this.estado.agendamentos.find(item => item.id === idEdicao) || null;
                if (!anterior) {
                    throw new ErroAplicacao('NAO_ENCONTRADO', 'Agendamento não encontrado.', [], 404);
                }
                if (this.obterPagamentoDoAgendamento(anterior.id)) {
                    throw new ErroAplicacao('INTEGRIDADE', 'Estorne o pagamento registrado antes de editar este agendamento.', [], 409);
                }
            }

            // Valida agendamento e disponibilidade ANTES de criar cliente novo (evita cliente órfão em erro).
            const previa = FabricaEntidades.criarAgendamento(
                { ...dadosFormulario, clienteId: dadosFormulario.clienteId || null },
                this.estado,
                anterior
            );
            ValidadorDominio.validarDisponibilidade(previa, this.estado.agendamentos);

            let clienteId = previa.clienteId;
            if (!clienteId && dadosFormulario.salvarNovoCliente && previa.clienteNome) {
                const existente = this.estado.clientes.find(c =>
                    normalizarTexto(c.nome) === normalizarTexto(previa.clienteNome) &&
                    c.telefone === previa.telefone
                );
                if (existente) {
                    clienteId = existente.id;
                } else {
                    const novoCliente = FabricaEntidades.criarCliente({
                        nome: previa.clienteNome,
                        telefone: previa.telefone,
                        email: '',
                        observacoes: ''
                    });
                    const clienteSalvo = await this.api.criarCliente(novoCliente);
                    clienteId = clienteSalvo?.id || novoCliente.id;
                }
            }

            const agendamento = clienteId === previa.clienteId ? previa : { ...previa, clienteId };
            const salvo = anterior
                ? await this.api.atualizarAgendamento(anterior.id, agendamento)
                : await this.api.criarAgendamento(agendamento);

            await this.carregarTudo();
            return salvo || agendamento;
        }

        async alterarStatusAgendamento(id, novoStatus) {
            if (!pertenceA(STATUS_AGENDAMENTO, novoStatus)) {
                throw new ErroAplicacao('VALIDACAO', 'Situação de agendamento inválida.', [{ campo: 'status', mensagem: 'Valor inválido.' }], 400);
            }
            const atual = this.estado.agendamentos.find(item => item.id === id);
            if (!atual) {
                throw new ErroAplicacao('NAO_ENCONTRADO', 'Agendamento não encontrado.', [], 404);
            }
            if (this.obterPagamentoDoAgendamento(id) && novoStatus !== 'ATENDIDO') {
                throw new ErroAplicacao('INTEGRIDADE', 'Estorne o pagamento registrado antes de alterar a situação deste agendamento.', [], 409);
            }
            if (atual.status === 'CANCELADO' && novoStatus === 'ATENDIDO') {
                throw new ErroAplicacao('INTEGRIDADE', 'Reative o agendamento cancelado antes de marcá-lo como atendido.', [], 409);
            }
            if (novoStatus === 'AGENDADO') {
                ValidadorDominio.validarDisponibilidade({ ...atual, status: 'AGENDADO' }, this.estado.agendamentos);
            }
            const salvo = await this.api.atualizarStatusAgendamento(id, novoStatus);
            await this.carregarTudo();
            return salvo;
        }

        async excluirAgendamento(id) {
            if (this.obterPagamentoDoAgendamento(id)) {
                throw new ErroAplicacao('INTEGRIDADE', 'Estorne o pagamento registrado antes de excluir este agendamento.', [], 409);
            }
            await this.api.excluirAgendamento(id);
            await this.carregarTudo();
        }

        async salvarCliente(dados, idEdicao = null) {
            let anterior = null;
            if (idEdicao) {
                anterior = this.estado.clientes.find(item => item.id === idEdicao) || null;
                if (!anterior) {
                    throw new ErroAplicacao('NAO_ENCONTRADO', 'Cliente não encontrado.', [], 404);
                }
            }
            const cliente = FabricaEntidades.criarCliente(dados, anterior);
            const salvo = anterior
                ? await this.api.atualizarCliente(anterior.id, cliente)
                : await this.api.criarCliente(cliente);
            await this.carregarTudo();
            return salvo || cliente;
        }

        async excluirCliente(id) {
            const possuiVinculo = this.estado.agendamentos.some(item => item.clienteId === id);
            if (possuiVinculo) {
                throw new ErroAplicacao('INTEGRIDADE', 'Não é possível excluir este cliente porque existem agendamentos vinculados ao histórico.', [], 409);
            }
            await this.api.excluirCliente(id);
            await this.carregarTudo();
        }

        async salvarServico(dados, idEdicao = null) {
            let anterior = null;
            if (idEdicao) {
                anterior = this.estado.servicos.find(item => item.id === idEdicao) || null;
                if (!anterior) {
                    throw new ErroAplicacao('NAO_ENCONTRADO', 'Serviço não encontrado.', [], 404);
                }
            }
            const servico = FabricaEntidades.criarServico(dados, anterior);
            const salvo = anterior
                ? await this.api.atualizarServico(anterior.id, servico)
                : await this.api.criarServico(servico);
            await this.carregarTudo();
            return salvo || servico;
        }

        async alternarAtivoServico(id) {
            const atual = this.estado.servicos.find(item => item.id === id);
            if (!atual) {
                throw new ErroAplicacao('NAO_ENCONTRADO', 'Serviço não encontrado.', [], 404);
            }
            await this.api.atualizarServico(id, { ...atual, ativo: !atual.ativo });
            await this.carregarTudo();
        }

        async salvarAdicional(dados, idEdicao = null) {
            let anterior = null;
            if (idEdicao) {
                anterior = this.estado.adicionais.find(item => item.id === idEdicao) || null;
                if (!anterior) {
                    throw new ErroAplicacao('NAO_ENCONTRADO', 'Adicional não encontrado.', [], 404);
                }
            }
            const adicional = FabricaEntidades.criarAdicional(dados, anterior);
            const salvo = anterior
                ? await this.api.atualizarAdicional(anterior.id, adicional)
                : await this.api.criarAdicional(adicional);
            await this.carregarTudo();
            return salvo || adicional;
        }

        async alternarAtivoAdicional(id) {
            const atual = this.estado.adicionais.find(item => item.id === id);
            if (!atual) {
                throw new ErroAplicacao('NAO_ENCONTRADO', 'Adicional não encontrado.', [], 404);
            }
            await this.api.atualizarAdicional(id, { ...atual, ativo: !atual.ativo });
            await this.carregarTudo();
        }

        async salvarProfissional(dados, idEdicao = null) {
            let anterior = null;
            if (idEdicao) {
                anterior = this.estado.profissionais.find(item => item.id === idEdicao) || null;
                if (!anterior) {
                    throw new ErroAplicacao('NAO_ENCONTRADO', 'Profissional não encontrado.', [], 404);
                }
            }
            const profissional = FabricaEntidades.criarProfissional(dados, anterior);

            if (anterior && anterior.categoria !== profissional.categoria) {
                const possuiAgendados = this.estado.agendamentos.some(
                    item => item.profissionalId === anterior.id && item.status === 'AGENDADO'
                );
                if (possuiAgendados) {
                    throw new ErroAplicacao(
                        'INTEGRIDADE',
                        'Há agendamentos pendentes vinculados a este profissional. Reagende-os antes de alterar a categoria.',
                        [],
                        409
                    );
                }
            }

            const salvo = anterior
                ? await this.api.atualizarProfissional(anterior.id, profissional)
                : await this.api.criarProfissional(profissional);
            await this.carregarTudo();
            return salvo || profissional;
        }

        async alternarAtivoProfissional(id) {
            const atual = this.estado.profissionais.find(item => item.id === id);
            if (!atual) {
                throw new ErroAplicacao('NAO_ENCONTRADO', 'Profissional não encontrado.', [], 404);
            }
            await this.api.atualizarProfissional(id, { ...atual, ativo: !atual.ativo });
            await this.carregarTudo();
        }

        async excluirProfissional(id) {
            const possuiVinculo = this.estado.agendamentos.some(item => item.profissionalId === id);
            if (possuiVinculo) {
                throw new ErroAplicacao('INTEGRIDADE', 'Não é possível excluir este profissional porque existem agendamentos vinculados. Utilize desativação.', [], 409);
            }
            await this.api.excluirProfissional(id);
            await this.carregarTudo();
        }

        async registrarPagamento(agendamentoId, formaPagamento) {
            const agendamento = this.estado.agendamentos.find(item => item.id === agendamentoId);
            if (!agendamento) {
                throw new ErroAplicacao('NAO_ENCONTRADO', 'Agendamento não encontrado.', [], 404);
            }
            if (agendamento.status !== 'ATENDIDO') {
                throw new ErroAplicacao('INTEGRIDADE', 'Somente atendimentos concluídos podem receber registro de pagamento.', [], 409);
            }
            if (this.obterPagamentoDoAgendamento(agendamentoId)) {
                throw new ErroAplicacao('CONFLITO', 'Este atendimento já possui um pagamento registrado.', [], 409);
            }

            const pagamento = FabricaEntidades.criarPagamento({
                agendamentoId,
                formaPagamento,
                valorCentavos: agendamento.valorCentavos
            });
            const salvo = await this.api.criarPagamento(pagamento);
            await this.carregarTudo();
            return salvo || pagamento;
        }

        async removerPagamento(pagamentoId) {
            await this.api.excluirPagamento(pagamentoId);
            await this.carregarTudo();
        }
    }

    /* --- src/js/roteador.js --- */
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

    /* --- src/js/formulario.js --- */
    /* ==========================================================================
       VIEW DO FORMULÁRIO DE AGENDAMENTO (#/agendar)
       Refatorado de src/js/formulario.js (corrigindo seletores legados Byte Burger).
       ========================================================================== */

    const ViewFormularioAgendamento = {
        montarCategoriasProfissional() {
            const container = obterPorId('profissionais');
            container.replaceChildren();
            for (const cat of Object.values(CATEGORIAS_PROFISSIONAL)) {
                const label = criarElemento('label', undefined, 'opcao');
                const input = criarElemento('input');
                input.type = 'radio';
                input.name = 'profissional';
                input.value = cat.codigo;
                input.required = true;
                input.dataset.preco = (cat.adicionalCentavos / 100).toFixed(2);

                const rotuloValor = cat.adicionalCentavos > 0
                    ? `+ ${formatarMoeda(cat.adicionalCentavos)}`
                    : 'Incluso';
                label.append(input, criarElemento('span', cat.rotulo), criarElemento('span', rotuloValor, 'valor'));
                container.append(label);
            }
        },

        sincronizarOpcoes(estado, itemEmEdicao = null) {
            preencherOpcoesSelect(
                obterPorId('cliente-cadastrado'),
                estado.clientes,
                cliente => ({
                    valor: cliente.id,
                    rotulo: cliente.telefone ? `${cliente.nome} (${cliente.telefone})` : cliente.nome
                })
            );

            const selectServico = obterPorId('servico');
            const servicoAtual = itemEmEdicao ? itemEmEdicao.servicoId : selectServico.value;
            const servicosVisiveis = estado.servicos.filter(s => s.ativo || s.id === servicoAtual);
            preencherOpcoesSelect(
                selectServico,
                servicosVisiveis,
                servico => ({
                    valor: servico.id,
                    rotulo: `${servico.nome}${servico.ativo ? '' : ' [Inativo]'} — ${formatarMoeda(servico.precoCentavos)} (${servico.duracaoMinutos} min)`,
                    dataset: {
                        preco: (servico.precoCentavos / 100).toFixed(2),
                        duracao: String(servico.duracaoMinutos)
                    }
                }),
                servicoAtual
            );

            const selectBarbeiro = obterPorId('barbeiro');
            const barbeiroAtual = itemEmEdicao ? (itemEmEdicao.profissionalId || '') : selectBarbeiro.value;
            const barbeirosVisiveis = estado.profissionais.filter(p => p.ativo || p.id === barbeiroAtual);
            preencherOpcoesSelect(
                selectBarbeiro,
                barbeirosVisiveis,
                prof => {
                    const cat = CATEGORIAS_PROFISSIONAL[prof.categoria]?.rotulo || prof.categoria;
                    return {
                        valor: prof.id,
                        rotulo: `${prof.nome} · ${cat}${prof.ativo ? '' : ' [Inativo]'}`
                    };
                },
                barbeiroAtual
            );

            this.sincronizarAdicionais(estado.adicionais, itemEmEdicao);
        },

        sincronizarAdicionais(adicionais, itemEmEdicao = null) {
            const selecionadosExtras = itemEmEdicao
                ? new Set(itemEmEdicao.adicionaisIds)
                : new Set([...document.querySelectorAll('#form-reserva input[name="adicional"]:checked')].map(el => el.value));

            const containerExtras = obterPorId('adicionais');
            containerExtras.replaceChildren();
            for (const extra of adicionais) {
                if (!extra.ativo && !selecionadosExtras.has(extra.id)) {
                    continue;
                }
                const label = criarElemento('label', undefined, 'opcao');
                const input = criarElemento('input');
                input.type = 'checkbox';
                input.name = 'adicional';
                input.value = extra.id;
                input.checked = selecionadosExtras.has(extra.id);
                input.dataset.preco = (extra.precoCentavos / 100).toFixed(2);
                input.dataset.duracao = String(extra.duracaoMinutos);

                const rotuloValor = extra.precoCentavos > 0 ? `+ ${formatarMoeda(extra.precoCentavos)}` : 'Cortesia';
                const textoExtra = extra.ativo ? extra.nome : `${extra.nome} [Inativo]`;
                label.append(input, criarElemento('span', textoExtra), criarElemento('span', rotuloValor, 'valor'));
                containerExtras.append(label);
            }
        },

        lerFormulario() {
            const form = obterPorId('form-reserva');
            const dados = new FormData(form);
            const radiosMarcados = [...form.querySelectorAll('input[type="radio"]:checked')];
            const adicionaisMarcados = [...form.querySelectorAll('input[name="adicional"]:checked')];
            return {
                clienteId: obterPorId('cliente-cadastrado').value || null,
                clienteNome: String(dados.get('nome') ?? '').trim(),
                telefone: String(dados.get('telefone') ?? '').trim(),
                salvarNovoCliente: obterPorId('salvar-novo-cliente').checked,
                servicoId: String(dados.get('servico') ?? ''),
                categoriaProfissional: radiosMarcados.find(input => input.name === 'profissional')?.value || '',
                profissionalId: String(dados.get('barbeiro') ?? '') || null,
                adicionaisIds: adicionaisMarcados.map(input => input.value),
                quantidade: Number(dados.get('quantidade')),
                prioridade: Number(dados.get('prioridade')),
                modalidade: radiosMarcados.find(input => input.name === 'modalidade')?.value || '',
                data: String(dados.get('data') ?? ''),
                horario: String(dados.get('horario') ?? ''),
                observacoes: String(dados.get('observacoes') ?? '').trim()
            };
        },

        preencherParaEdicao(item, estado) {
            this.sincronizarOpcoes(estado, item);
            obterPorId('cliente-cadastrado').value = item.clienteId || '';
            obterPorId('nome').value = item.clienteNome;
            obterPorId('telefone').value = item.telefone || '';
            obterPorId('salvar-novo-cliente').checked = false;
            obterPorId('servico').value = item.servicoId;
            obterPorId('barbeiro').value = item.profissionalId || '';
            obterPorId('quantidade').value = String(item.quantidade);
            obterPorId('prioridade').value = String(item.prioridade);
            obterPorId('data').value = item.data;
            obterPorId('horario').value = item.horario;
            obterPorId('observacoes').value = item.observacoes || '';

            for (const radio of document.querySelectorAll('#form-reserva input[type="radio"]')) {
                if (radio.name === 'profissional') {
                    radio.checked = radio.value === item.categoriaProfissional;
                } else if (radio.name === 'modalidade') {
                    radio.checked = radio.value === item.modalidade;
                }
            }
            for (const checkbox of document.querySelectorAll('#form-reserva input[name="adicional"]')) {
                checkbox.checked = item.adicionaisIds.includes(checkbox.value);
            }

            obterPorId('titulo-formulario').textContent = 'Editar agendamento';
            obterPorId('btn-adicionar').textContent = 'Salvar alterações';
            obterPorId('btn-cancelar-edicao').hidden = false;
            limparErrosFormulario('mensagens', obterPorId('form-reserva'));
            this.atualizarPrevia(estado);
        },

        limpar(estado) {
            obterPorId('form-reserva').reset();
            obterPorId('data').value = hojeISO();
            obterPorId('quantidade').value = '1';
            obterPorId('prioridade').value = '0';
            obterPorId('titulo-formulario').textContent = 'Novo agendamento';
            obterPorId('btn-adicionar').textContent = 'Registrar agendamento';
            obterPorId('btn-cancelar-edicao').hidden = true;
            this.sincronizarOpcoes(estado, null);
            limparErrosFormulario('mensagens', obterPorId('form-reserva'));
            this.atualizarPrevia(estado);
        },

        atualizarPrevia(estado) {
            obterPorId('valor-prioridade').value = `${obterPorId('prioridade').value}/5`;
            obterPorId('container-salvar-cliente').hidden = Boolean(obterPorId('cliente-cadastrado').value);

            const dados = this.lerFormulario();
            const precoEmCentavos = elemento => Math.round(Number(elemento?.dataset.preco || 0) * 100);
            const precoServico = precoEmCentavos(obterPorId('servico').selectedOptions[0]);
            const precoCategoria = precoEmCentavos(document.querySelector('#form-reserva input[name="profissional"]:checked'));
            const precoAdicionais = [...document.querySelectorAll('#form-reserva input[name="adicional"]:checked')]
                .reduce((total, input) => total + precoEmCentavos(input), 0);
            const valor = calcularSubtotal(precoServico, precoCategoria, precoAdicionais, dados.quantidade);
            const duracao = CalculadoraDominio.calcularDuracaoMinutos(dados, estado.servicos, estado.adicionais);

            obterPorId('valor-tempo-real').textContent = formatarMoeda(valor);

            const aviso = obterPorId('fim-previsto');
            aviso.classList.remove('ajuda-alerta');

            if (dados.horario && duracao > 0) {
                const inicio = horaParaMinutos(dados.horario);
                const fim = inicio + duracao;
                let texto = `Duração estimada: ${duracao} min · término previsto às ${minutosParaHora(fim)}.`;
                if (inicio < CONFIGURACAO.expediente.aberturaMinutos || fim > CONFIGURACAO.expediente.fechamentoMinutos) {
                    texto += ` Atenção: fora do expediente (${CONFIGURACAO.expediente.aberturaHora} às ${CONFIGURACAO.expediente.fechamentoHora}).`;
                    aviso.classList.add('ajuda-alerta');
                }
                aviso.textContent = texto;
            } else if (duracao > 0) {
                aviso.textContent = `Duração estimada: ${duracao} min.`;
            } else {
                aviso.textContent = '';
            }
        }
    };

    /* --- src/js/pedidos.js --- */
    /* ==========================================================================
       VIEW DA AGENDA (#/agenda) E MODAL PRÓPRIA DE CONFIRMAÇÃO (<dialog>)
       Refatorado de src/js/pedidos.js (substituindo cartões Byte Burger pela tabela V3).
       ========================================================================== */

    const ViewModalConfirmacao = {
        acaoConfirmada: null,
        elementoRetorno: null,

        abrir({ titulo, descricao, rotuloConfirmar = 'Confirmar', aoConfirmar }) {
            this.elementoRetorno = document.activeElement;
            this.acaoConfirmada = aoConfirmar;
            obterPorId('titulo-modal').textContent = titulo;
            obterPorId('texto-modal').textContent = descricao;
            obterPorId('btn-confirmar-remocao').textContent = rotuloConfirmar;
            obterPorId('modal-confirmacao').showModal();
        },

        fechar() {
            const modal = obterPorId('modal-confirmacao');
            if (modal.open) {
                modal.close();
            }
        },

        configurar() {
            const modal = obterPorId('modal-confirmacao');
            obterPorId('btn-cancelar-remocao').addEventListener('click', () => this.fechar());
            obterPorId('btn-confirmar-remocao').addEventListener('click', () => {
                const callback = this.acaoConfirmada;
                this.acaoConfirmada = null;
                this.fechar();
                if (callback) {
                    callback();
                }
            });
            modal.addEventListener('close', () => {
                this.acaoConfirmada = null;
                if (this.elementoRetorno && document.contains(this.elementoRetorno)) {
                    this.elementoRetorno.focus();
                }
                this.elementoRetorno = null;
            });
        }
    };

    function obterRotuloPrioridade(nivel) {
        if (nivel >= 4) return `Urgente (${nivel}/5)`;
        if (nivel >= 2) return `Padrão (${nivel}/5)`;
        return `Flexível (${nivel}/5)`;
    }

    const ViewAgenda = {
        lerFiltros() {
            return {
                busca: obterPorId('busca-cliente').value,
                profissionalId: obterPorId('filtro-profissional').value,
                modalidade: obterPorId('filtro-modalidade').value,
                status: obterPorId('filtro-status').value,
                data: obterPorId('filtro-data').value,
                ordem: obterPorId('ordenar-lista').value
            };
        },

        atualizarFiltroProfissional(profissionais) {
            preencherOpcoesSelect(
                obterPorId('filtro-profissional'),
                profissionais,
                prof => ({
                    valor: prof.id,
                    rotulo: `${prof.nome}${prof.ativo ? '' : ' (inativo)'}`
                })
            );
        },

        criarCartaoAgendamento(item, temPagamento) {
            const cartao = criarElemento('article', undefined, 'linha-agendamento');
            cartao.setAttribute('aria-label', `Agendamento de ${item.clienteNome}, ${formatarDataBR(item.data)} às ${item.horario}`);
            cartao.dataset.subtotalCentavos = String(item.valorCentavos);
            cartao.classList.toggle('concluido', item.status === 'ATENDIDO');

            const tdHorario = criarElemento('div', undefined, 'celula-agendamento');
            const fimTexto = minutosParaHora(horaParaMinutos(item.horario) + (item.duracaoMinutos || CONFIGURACAO.expediente.duracaoPadraoMinutos));
            tdHorario.appendChild(criarElemento('strong', item.horario, 'numero'));
            tdHorario.appendChild(criarElemento('small', `${formatarDataBR(item.data)} · até ${fimTexto}`));

            const tdCliente = criarElemento('div', undefined, 'celula-agendamento');
            tdCliente.appendChild(criarElemento('strong', item.clienteNome));
            tdCliente.appendChild(criarElemento('small', `${item.servicoNome} · ${MODALIDADES[item.modalidade] || item.modalidade} · ${item.quantidade} vaga(s)`));
            const prioridade = criarElemento('span', obterRotuloPrioridade(item.prioridade), 'indicador-prioridade');
            if (item.prioridade >= 4) prioridade.classList.add('prioridade-alta');
            tdCliente.appendChild(prioridade);
            if (item.telefone) {
                tdCliente.appendChild(criarElemento('small', item.telefone));
            }
            if (item.adicionaisNomes && item.adicionaisNomes.length > 0) {
                tdCliente.appendChild(criarElemento('small', `Extras: ${item.adicionaisNomes.join(', ')}`));
            }
            if (item.observacoes) {
                tdCliente.appendChild(criarElemento('small', `Obs.: ${item.observacoes}`));
            }

            const tdProfissional = criarElemento('div', undefined, 'celula-agendamento');
            const categoriaRotulo = CATEGORIAS_PROFISSIONAL[item.categoriaProfissional]?.rotulo || item.categoriaProfissional;
            tdProfissional.appendChild(criarElemento('strong', item.profissionalNome || 'Não definido'));
            tdProfissional.appendChild(criarElemento('small', `Categoria ${categoriaRotulo}`));

            const tdValor = criarElemento('div', undefined, 'celula-agendamento');
            tdValor.appendChild(criarElemento('strong', formatarMoeda(item.valorCentavos), 'numero'));
            if (temPagamento) {
                tdValor.appendChild(criarElemento('small', 'Pago'));
            }

            const tdStatus = criarElemento('div', undefined, 'celula-agendamento');
            const badge = criarElemento('span', STATUS_AGENDAMENTO[item.status] || item.status, 'status');
            badge.dataset.status = item.status;
            tdStatus.appendChild(badge);

            const tdAcoes = criarElemento('div', undefined, 'celula-agendamento');
            const acoes = criarElemento('div', undefined, 'acoes-linha');
            acoes.appendChild(criarBotaoAcao('editar', 'Editar', item.id));
            acoes.appendChild(criarBotaoAcao(
                'alternar',
                item.status === 'ATENDIDO' ? 'Reabrir' : (item.status === 'CANCELADO' ? 'Reativar' : 'Concluir'),
                item.id
            ));
            if (item.status === 'AGENDADO') {
                acoes.appendChild(criarBotaoAcao('cancelar', 'Cancelar', item.id));
            }
            acoes.appendChild(criarBotaoAcao('excluir', 'Excluir', item.id, 'perigo'));
            tdAcoes.appendChild(acoes);

            cartao.appendChild(tdHorario);
            cartao.appendChild(tdCliente);
            cartao.appendChild(tdProfissional);
            cartao.appendChild(tdValor);
            cartao.appendChild(tdStatus);
            cartao.appendChild(tdAcoes);
            return cartao;
        },

        atualizarResumoDom() {
            const linhas = [...document.querySelectorAll('#lista-reservas article[data-subtotal-centavos]')];
            const total = linhas.reduce((soma, linha) => soma + Number(linha.dataset.subtotalCentavos || 0), 0);
            obterPorId('resultado').textContent = `${linhas.length} agendamento(s) · Total: ${formatarMoeda(total)}`;
        },

        renderizarGradeHorarios(estado, filtros) {
            const dataReferencia = filtros.data || hojeISO();
            const profissional = estado.profissionais.find(p => p.id === filtros.profissionalId) || null;
            const slots = CalculadoraDominio.calcularGradeHorarios(dataReferencia, filtros.profissionalId, estado.agendamentos);
            const livres = slots.filter(slot => !slot.ocupado).length;

            const alvoTexto = profissional ? ` · ${profissional.nome}` : ' · visão geral da barbearia';
            obterPorId('subtitulo-grade-horarios').textContent =
                `${formatarDataBR(dataReferencia)}${alvoTexto} · ${livres} de ${slots.length} faixa(s) livres (clique para agendar)`;

            const botoes = slots.map(slot => {
                const botao = criarElemento('button', slot.horario, 'slot-horario');
                botao.type = 'button';
                botao.dataset.acao = 'agendar-horario';
                botao.dataset.data = dataReferencia;
                botao.dataset.horario = slot.horario;
                botao.dataset.profissionalId = filtros.profissionalId || '';
                botao.dataset.ocupado = String(slot.ocupado);
                if (slot.ocupado) {
                    botao.disabled = true;
                    botao.setAttribute('aria-label', `Horário ${slot.horario} ocupado`);
                } else {
                    botao.setAttribute('aria-label', `Agendar para ${formatarDataBR(dataReferencia)} às ${slot.horario}`);
                }
                return botao;
            });

            obterPorId('grade-horarios-lista').replaceChildren(...botoes);
        },

        renderizar(estado) {
            this.atualizarFiltroProfissional(estado.profissionais);
            const filtros = this.lerFiltros();
            const visiveis = filtrarEOrdenarAgendamentos(estado.agendamentos, filtros);
            const idsPagos = new Set(estado.pagamentos.map(p => p.agendamentoId));

            const lista = obterPorId('lista-reservas');
            lista.replaceChildren();
            for (const item of visiveis) {
                lista.appendChild(this.criarCartaoAgendamento(item, idsPagos.has(item.id)));
            }
            this.atualizarResumoDom();
            obterPorId('lista-vazia').hidden = visiveis.length > 0;
            obterPorId('texto-vazio').textContent = estado.agendamentos.length > 0
                ? 'Nenhum agendamento corresponde aos filtros aplicados.'
                : 'Registre o primeiro atendimento na página Agendar.';

            this.renderizarGradeHorarios(estado, filtros);
        }
    };

    /* --- src/js/resumo.js --- */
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

    /* --- src/js/modulos.js --- */
    /* ==========================================================================
       VIEWS DOS MÓDULOS DE GESTÃO: CLIENTES, SERVIÇOS, EQUIPE E FINANCEIRO
       ========================================================================== */

    const ViewClientes = {
        historicoAbertoId: null,

        obterHistorico(cliente, agendamentos) {
            const telLimpo = cliente.telefone.replace(/\D/g, '');
            return agendamentos
                .filter(ag => ag.clienteId === cliente.id || (!ag.clienteId && telLimpo && ag.telefone.replace(/\D/g, '') === telLimpo))
                .slice()
                .sort(ESTRATEGIAS_ORDENACAO.horario)
                .reverse();
        },

        renderizar(estado) {
            const termo = normalizarTexto(obterPorId('busca-cadastro').value);
            const filtrados = estado.clientes.filter(c =>
                normalizarTexto(`${c.nome} ${c.telefone} ${c.email}`).includes(termo)
            );

            const linhas = filtrados.map(cliente => {
                const historico = this.obterHistorico(cliente, estado.agendamentos);
                const concluidos = historico.filter(h => h.status === 'ATENDIDO').length;
                const contato = [
                    cliente.telefone || 'Sem telefone',
                    cliente.email || null,
                    `${historico.length} reserva(s)`,
                    `${concluidos} concluído(s)`
                ].filter(Boolean).join(' · ');

                const linha = criarElemento('div', undefined, 'linha-cadastro');
                const info = criarElemento('div');
                info.append(criarElemento('strong', cliente.nome), criarElemento('small', contato));
                if (cliente.observacoes) {
                    info.append(criarElemento('small', `Obs.: ${cliente.observacoes}`));
                }

                const acoes = criarElemento('div', undefined, 'acoes-linha');
                acoes.append(
                    criarBotaoAcao('cliente-agendar', 'Agendar', cliente.id),
                    criarBotaoAcao('cliente-historico', this.historicoAbertoId === cliente.id ? 'Ocultar histórico' : 'Histórico', cliente.id),
                    criarBotaoAcao('cliente-editar', 'Editar', cliente.id),
                    criarBotaoAcao('cliente-excluir', 'Excluir', cliente.id, 'perigo')
                );

                linha.append(info, acoes);

                if (this.historicoAbertoId === cliente.id) {
                    const bloco = criarElemento('div', undefined, 'historico-inline');
                    bloco.append(criarElemento('strong', `Histórico de atendimentos (${historico.length})`));
                    if (historico.length === 0) {
                        bloco.append(criarElemento('p', 'Nenhum atendimento registrado para este cliente.', 'ajuda'));
                    } else {
                        const lista = criarElemento('ul');
                        for (const item of historico) {
                            const texto = `${formatarDataBR(item.data)} ${item.horario} — ${item.servicoNome} (${STATUS_AGENDAMENTO[item.status]}) · ${formatarMoeda(item.valorCentavos)}`;
                            lista.append(criarElemento('li', texto));
                        }
                        bloco.append(lista);
                    }
                    linha.append(bloco);
                }

                return linha;
            });

            preencherListaSimples('lista-clientes', linhas, 'Nenhum cliente cadastrado.');
        }
    };

    const ViewServicos = {
        renderizar(estado) {
            this.renderizarServicos(estado);
            this.renderizarAdicionais(estado.adicionais);
        },

        renderizarServicos(estado) {
            const termo = normalizarTexto(obterPorId('busca-servico').value);
            const filtroAtivo = obterPorId('filtro-servico-ativo').value;

            const servicosFiltrados = estado.servicos.filter(servico => {
                if (termo && !normalizarTexto(`${servico.nome} ${servico.categoria}`).includes(termo)) {
                    return false;
                }
                if (filtroAtivo === 'ativos' && !servico.ativo) {
                    return false;
                }
                if (filtroAtivo === 'inativos' && servico.ativo) {
                    return false;
                }
                return true;
            });

            const linhasServicos = servicosFiltrados.map(servico => {
                const tr = criarElemento('tr');
                const concluidos = estado.agendamentos.filter(a => a.servicoId === servico.id && a.status === 'ATENDIDO').length;

                tr.append(
                    criarElemento('td', servico.nome),
                    criarElemento('td', servico.categoria),
                    criarElemento('td', `${servico.duracaoMinutos} min`, 'numero'),
                    criarElemento('td', formatarMoeda(servico.precoCentavos), 'numero')
                );

                const tdSituacao = criarElemento('td');
                const status = criarElemento('span', servico.ativo ? 'Ativo' : 'Inativo', 'status');
                status.dataset.status = servico.ativo ? 'ATIVO' : 'INATIVO';
                tdSituacao.append(status);
                tr.append(tdSituacao);

                tr.append(criarElemento('td', String(concluidos), 'numero'));

                const tdAcoes = criarElemento('td');
                const acoes = criarElemento('div', undefined, 'acoes-linha');
                acoes.append(
                    criarBotaoAcao('servico-editar', 'Editar', servico.id),
                    criarBotaoAcao('servico-alternar', servico.ativo ? 'Desativar' : 'Ativar', servico.id, servico.ativo ? 'perigo' : '')
                );
                tdAcoes.append(acoes);
                tr.append(tdAcoes);

                return tr;
            });

            if (linhasServicos.length === 0) {
                const tr = criarElemento('tr');
                const td = criarElemento('td', 'Nenhum serviço encontrado.', 'aviso-local');
                td.colSpan = 7;
                tr.append(td);
                obterPorId('lista-servicos').replaceChildren(tr);
                return;
            }
            obterPorId('lista-servicos').replaceChildren(...linhasServicos);
        },

        renderizarAdicionais(adicionais) {
            const linhasExtras = adicionais.map(extra => {
                const linha = criarElemento('div', undefined, 'linha-cadastro');
                const info = criarElemento('div');
                const precoTexto = extra.precoCentavos > 0 ? formatarMoeda(extra.precoCentavos) : 'Cortesia';
                const detalhes = `${precoTexto} · ${extra.duracaoMinutos} min · ${extra.ativo ? 'Ativo' : 'Inativo'}`;
                info.append(criarElemento('strong', extra.nome), criarElemento('small', detalhes));

                const acoes = criarElemento('div', undefined, 'acoes-linha');
                acoes.append(
                    criarBotaoAcao('adicional-editar', 'Editar', extra.id),
                    criarBotaoAcao('adicional-alternar', extra.ativo ? 'Desativar' : 'Ativar', extra.id, extra.ativo ? 'perigo' : '')
                );

                linha.append(info, acoes);
                return linha;
            });

            preencherListaSimples('lista-extras', linhasExtras, 'Nenhum cuidado extra cadastrado.');
        }
    };

    const ViewEquipe = {
        renderizar(estado) {
            const linhas = estado.profissionais.map(prof => {
                const pendentes = estado.agendamentos.filter(a => a.profissionalId === prof.id && a.status === 'AGENDADO').length;
                const concluidos = estado.agendamentos.filter(a => a.profissionalId === prof.id && a.status === 'ATENDIDO').length;
                const cat = CATEGORIAS_PROFISSIONAL[prof.categoria]?.rotulo || prof.categoria;
                const linhaDetalhes = [
                    cat,
                    prof.especialidade || 'Especialidade geral',
                    prof.disponibilidade,
                    prof.ativo ? 'Ativo' : 'Inativo',
                    `${pendentes} pendente(s)`,
                    `${concluidos} concluído(s)`
                ].filter(Boolean).join(' · ');

                const linha = criarElemento('div', undefined, 'linha-cadastro');
                const info = criarElemento('div');
                info.append(criarElemento('strong', prof.nome), criarElemento('small', linhaDetalhes));

                const acoes = criarElemento('div', undefined, 'acoes-linha');
                acoes.append(
                    criarBotaoAcao('equipe-atendimentos', 'Atendimentos', prof.id),
                    criarBotaoAcao('equipe-editar', 'Editar', prof.id),
                    criarBotaoAcao('equipe-alternar', prof.ativo ? 'Desativar' : 'Ativar', prof.id),
                    criarBotaoAcao('equipe-excluir', 'Excluir', prof.id, 'perigo')
                );

                linha.append(info, acoes);
                return linha;
            });

            preencherListaSimples('lista-equipe', linhas, 'Cadastre o primeiro profissional da equipe.');
        }
    };

    const ViewFinanceiro = {
        lerFiltros() {
            return {
                dataInicio: obterPorId('fin-data-inicio').value,
                dataFim: obterPorId('fin-data-fim').value,
                forma: obterPorId('fin-forma').value
            };
        },

        filtrarAgendamentosPeriodo(estado, filtros) {
            return estado.agendamentos.filter(item =>
                (!filtros.dataInicio || item.data >= filtros.dataInicio) &&
                (!filtros.dataFim || item.data <= filtros.dataFim)
            );
        },

        filtrarAtendimentos(estado, filtros, mapaPagamentos = new Map(estado.pagamentos.map(p => [p.agendamentoId, p]))) {
            return this.filtrarAgendamentosPeriodo(estado, filtros)
                .filter(item => item.status === 'ATENDIDO')
                .filter(item => {
                    const pag = mapaPagamentos.get(item.id);
                    if (filtros.forma === 'PENDENTE') {
                        return !pag;
                    }
                    if (filtros.forma) {
                        return pag && pag.formaPagamento === filtros.forma;
                    }
                    return true;
                });
        },

        renderizar(estado) {
            const filtros = this.lerFiltros();
            const noPeriodo = this.filtrarAgendamentosPeriodo(estado, filtros);
            const resumo = CalculadoraDominio.calcularResumoFinanceiro(noPeriodo, estado.pagamentos);
            const mapaPagamentos = new Map(estado.pagamentos.map(p => [p.agendamentoId, p]));

            obterPorId('fin-previsto').textContent = formatarMoeda(resumo.previstoCentavos);
            obterPorId('fin-recebido').textContent = formatarMoeda(resumo.recebidoCentavos);
            obterPorId('fin-pendente').textContent = formatarMoeda(resumo.pendenteCentavos);
            obterPorId('fin-ticket-medio').textContent = formatarMoeda(resumo.ticketMedioCentavos);
            obterPorId('fin-qtd').textContent = String(resumo.quantidadePagamentos);

            const atendidos = this.filtrarAtendimentos(estado, filtros, mapaPagamentos)
                .slice()
                .sort(ESTRATEGIAS_ORDENACAO.horario)
                .reverse();

            const linhas = atendidos.map(item => {
                const pagamento = mapaPagamentos.get(item.id);
                const linha = criarElemento('div', undefined, 'linha-cadastro');
                const info = criarElemento('div');
                info.append(
                    criarElemento('strong', `${item.clienteNome} · ${formatarMoeda(item.valorCentavos)}`),
                    criarElemento(
                        'small',
                        `${formatarDataBR(item.data)} às ${item.horario} · ${item.servicoNome} · ${
                            pagamento ? `Recebido via ${FORMAS_PAGAMENTO[pagamento.formaPagamento] || pagamento.formaPagamento}` : 'Pagamento pendente'
                        }`
                    )
                );

                const acoes = criarElemento('div', undefined, 'acoes-linha');
                if (pagamento) {
                    acoes.append(criarBotaoAcao('fin-estornar', 'Estornar registro', pagamento.id, 'perigo'));
                } else {
                    const select = criarElemento('select');
                    select.dataset.formaSelect = item.id;
                    select.setAttribute('aria-label', `Forma de pagamento de ${item.clienteNome}`);
                    for (const [codigo, rotulo] of Object.entries(FORMAS_PAGAMENTO)) {
                        const op = criarElemento('option', rotulo);
                        op.value = codigo;
                        select.append(op);
                    }
                    acoes.append(select, criarBotaoAcao('fin-pagar', 'Registrar pagamento', item.id, 'primario'));
                }

                linha.append(info, acoes);
                return linha;
            });

            preencherListaSimples('lista-financeiro', linhas, 'Nenhum atendimento concluído encontrado no período selecionado.');
        }
    };

    /* --- src/js/principal.js --- */
    /* ==========================================================================
       CONTROLLER PRINCIPAL, EVENT DELEGATION E COMPOSITION ROOT
       Refatorado de src/js/principal.js (coordenando todas as 7 rotas via DI).
       ========================================================================== */

    class ControladorAplicacao {
        constructor(fachada, preferencias) {
            this.fachada = fachada;
            this.preferencias = preferencias;
            this.idEdicaoAgendamento = null;
            this.emExecucao = false;
            this.armazenamentoDisponivel = true;
            this.roteador = new RoteadorHash(
                () => this.aoTrocarRota(),
                rotaInvalida => this.notificar(`Rota "#/${rotaInvalida}" não encontrada. Redirecionado para Início.`)
            );
        }

        notificar(mensagem) {
            obterPorId('notificacao').textContent = mensagem;
        }

        definirCarregamento(ativo) {
            this.emExecucao = ativo;
            obterPorId('indicador-carregamento').hidden = !ativo;
            obterPorId('conteudo').setAttribute('aria-busy', String(ativo));
            for (const id of ['btn-adicionar', 'btn-salvar-cliente', 'btn-salvar-servico', 'btn-salvar-adicional', 'btn-salvar-equipe']) {
                const botao = obterPorId(id);
                if (botao) {
                    botao.disabled = ativo || !this.armazenamentoDisponivel;
                }
            }
        }

        async executarAcaoAssincrona(operacao, containerErroId = null, formElement = null) {
            if (this.emExecucao) {
                return false;
            }
            if (!this.armazenamentoDisponivel) {
                this.notificar('Operação indisponível: falha no acesso aos dados.');
                return false;
            }

            if (containerErroId) {
                limparErrosFormulario(containerErroId, formElement);
            }

            this.definirCarregamento(true);
            try {
                await operacao();
                this.renderizarTudo();
                return true;
            } catch (erro) {
                const mensagem = erro instanceof ErroAplicacao
                    ? erro.message
                    : 'Não foi possível concluir a operação.';
                if (containerErroId && erro instanceof ErroAplicacao && erro.detalhes.length > 0) {
                    exibirErrosFormulario(containerErroId, erro.detalhes, formElement);
                } else if (containerErroId) {
                    exibirErrosFormulario(containerErroId, [{ campo: null, mensagem }], formElement);
                } else {
                    this.notificar(mensagem);
                }
                return false;
            } finally {
                this.definirCarregamento(false);
            }
        }

        aplicarTema(tema) {
            const escuro = tema === 'escuro';
            document.documentElement.dataset.tema = escuro ? 'escuro' : 'claro';
            obterPorId('btn-tema').textContent = escuro ? 'Tema claro' : 'Tema escuro';
            obterPorId('btn-tema').setAttribute('aria-pressed', String(escuro));
        }

        renderizarTudo() {
            const estado = this.fachada.obterEstado();
            const itemEdicao = this.idEdicaoAgendamento
                ? estado.agendamentos.find(a => a.id === this.idEdicaoAgendamento)
                : null;

            ViewInicio.renderizar(estado);
            ViewAgenda.renderizar(estado);
            ViewFormularioAgendamento.sincronizarOpcoes(estado, itemEdicao);
            ViewFormularioAgendamento.atualizarPrevia(estado);
            ViewClientes.renderizar(estado);
            ViewServicos.renderizar(estado);
            ViewEquipe.renderizar(estado);
            ViewFinanceiro.renderizar(estado);
        }

        aoTrocarRota() {
            if (this.roteador.rotaAtual === 'agendar' && !this.idEdicaoAgendamento) {
                ViewFormularioAgendamento.atualizarPrevia(this.fachada.obterEstado());
            }
        }

        iniciarNovoAgendamentoComContexto({ clienteId = '', data = '', horario = '', profissionalId = '' } = {}) {
            const estado = this.fachada.obterEstado();
            this.idEdicaoAgendamento = null;
            ViewFormularioAgendamento.limpar(estado);

            if (clienteId) {
                obterPorId('cliente-cadastrado').value = clienteId;
                this.preencherDadosClienteSelecionado();
            }
            if (data) {
                obterPorId('data').value = data;
            }
            if (horario) {
                obterPorId('horario').value = horario;
            }
            if (profissionalId) {
                obterPorId('barbeiro').value = profissionalId;
                this.sincronizarCategoriaDoBarbeiro();
            }

            ViewFormularioAgendamento.atualizarPrevia(estado);
            this.roteador.navegar('agendar');
            obterPorId('nome').focus();
        }

        preencherDadosClienteSelecionado() {
            const id = obterPorId('cliente-cadastrado').value;
            const cliente = this.fachada.obterEstado().clientes.find(c => c.id === id);
            if (cliente) {
                obterPorId('nome').value = cliente.nome;
                obterPorId('telefone').value = cliente.telefone;
                obterPorId('salvar-novo-cliente').checked = false;
            }
            ViewFormularioAgendamento.atualizarPrevia(this.fachada.obterEstado());
        }

        sincronizarCategoriaDoBarbeiro() {
            const id = obterPorId('barbeiro').value;
            const prof = this.fachada.obterEstado().profissionais.find(p => p.id === id);
            if (prof) {
                for (const radio of document.querySelectorAll('#form-reserva input[name="profissional"]')) {
                    radio.checked = radio.value === prof.categoria;
                }
            }
            ViewFormularioAgendamento.atualizarPrevia(this.fachada.obterEstado());
        }

        exportarCsvAgenda() {
            const estado = this.fachada.obterEstado();
            const filtrados = filtrarEOrdenarAgendamentos(estado.agendamentos, ViewAgenda.lerFiltros());
            const cabecalho = ['Data', 'Horário', 'Cliente', 'Telefone', 'Serviço', 'Profissional', 'Modalidade', 'Situação', 'Valor (R$)'];
            const linhas = filtrados.map(item => [
                item.data,
                item.horario,
                item.clienteNome,
                item.telefone,
                item.servicoNome,
                item.profissionalNome || CATEGORIAS_PROFISSIONAL[item.categoriaProfissional]?.rotulo || '',
                MODALIDADES[item.modalidade] || item.modalidade,
                STATUS_AGENDAMENTO[item.status] || item.status,
                (item.valorCentavos / 100).toFixed(2).replace('.', ',')
            ]);
            baixarCsv('agenda-ferro-e-navalha.csv', cabecalho, linhas);
            this.notificar(`Arquivo CSV exportado com ${filtrados.length} registro(s).`);
        }

        exportarCsvFinanceiro() {
            const estado = this.fachada.obterEstado();
            const filtros = ViewFinanceiro.lerFiltros();
            const mapaPagamentos = new Map(estado.pagamentos.map(p => [p.agendamentoId, p]));
            const noPeriodo = ViewFinanceiro.filtrarAtendimentos(estado, filtros, mapaPagamentos);

            const cabecalho = ['Data', 'Horário', 'Cliente', 'Serviço', 'Situação financeira', 'Forma de pagamento', 'Valor (R$)'];
            const linhas = noPeriodo.map(item => {
                const pag = mapaPagamentos.get(item.id);
                return [
                    item.data,
                    item.horario,
                    item.clienteNome,
                    item.servicoNome,
                    pag ? 'Recebido' : 'Pendente',
                    pag ? (FORMAS_PAGAMENTO[pag.formaPagamento] || pag.formaPagamento) : '-',
                    (item.valorCentavos / 100).toFixed(2).replace('.', ',')
                ];
            });
            baixarCsv('financeiro-ferro-e-navalha.csv', cabecalho, linhas);
            this.notificar(`Relatório financeiro CSV exportado com ${noPeriodo.length} atendimento(s).`);
        }

        configurarEventos() {
            this.configurarEventosGlobais();
            this.configurarEventosInicio();
            this.configurarEventosAgendar();
            this.configurarEventosAgenda();
            this.configurarEventosClientes();
            this.configurarEventosServicos();
            this.configurarEventosAdicionais();
            this.configurarEventosEquipe();
            this.configurarEventosFinanceiro();
        }

        configurarEventosGlobais() {
            ViewModalConfirmacao.configurar();

            document.querySelector('.pular').addEventListener('click', evento => {
                evento.preventDefault();
                obterPorId('conteudo').focus();
            });

            obterPorId('btn-tema').addEventListener('click', () => {
                const proximo = document.documentElement.dataset.tema === 'escuro' ? 'claro' : 'escuro';
                this.aplicarTema(proximo);
                if (!this.preferencias.salvarTema(proximo)) {
                    this.notificar('Tema aplicado, mas não foi possível salvar a preferência no navegador.');
                }
            });
        }

        configurarEventosInicio() {
            obterPorId('proximos').addEventListener('click', evento => {
                const botao = evento.target.closest('button[data-acao]');
                if (!botao) return;
                if (botao.dataset.acao === 'inicio-ver-agenda') {
                    this.roteador.navegar('agenda');
                } else if (botao.dataset.acao === 'inicio-atender') {
                    this.executarAcaoAssincrona(async () => {
                        await this.fachada.alterarStatusAgendamento(botao.dataset.id, 'ATENDIDO');
                        this.notificar('Atendimento marcado como concluído.');
                    });
                }
            });
        }

        configurarEventosAgendar() {
            const formReserva = obterPorId('form-reserva');
            formReserva.addEventListener('submit', async evento => {
                evento.preventDefault();
                const editando = Boolean(this.idEdicaoAgendamento);
                const dados = ViewFormularioAgendamento.lerFormulario();

                const ok = await this.executarAcaoAssincrona(async () => {
                    await this.fachada.salvarAgendamento(dados, this.idEdicaoAgendamento);
                    this.idEdicaoAgendamento = null;
                    ViewFormularioAgendamento.limpar(this.fachada.obterEstado());
                    this.notificar(editando ? 'Agendamento atualizado com sucesso.' : 'Agendamento registrado com sucesso.');
                }, 'mensagens', formReserva);

                if (ok) {
                    obterPorId('nome').focus();
                }
            });

            formReserva.addEventListener('input', () => ViewFormularioAgendamento.atualizarPrevia(this.fachada.obterEstado()));
            formReserva.addEventListener('change', () => ViewFormularioAgendamento.atualizarPrevia(this.fachada.obterEstado()));
            obterPorId('cliente-cadastrado').addEventListener('change', () => this.preencherDadosClienteSelecionado());
            obterPorId('barbeiro').addEventListener('change', () => this.sincronizarCategoriaDoBarbeiro());

            obterPorId('btn-limpar').addEventListener('click', () => {
                this.idEdicaoAgendamento = null;
                ViewFormularioAgendamento.limpar(this.fachada.obterEstado());
                obterPorId('nome').focus();
            });

            obterPorId('btn-cancelar-edicao').addEventListener('click', () => {
                this.idEdicaoAgendamento = null;
                ViewFormularioAgendamento.limpar(this.fachada.obterEstado());
                this.roteador.navegar('agenda');
            });
        }

        configurarEventosAgenda() {
            for (const id of ['busca-cliente', 'filtro-profissional', 'filtro-modalidade', 'filtro-status', 'filtro-data', 'ordenar-lista']) {
                obterPorId(id).addEventListener(id === 'busca-cliente' ? 'input' : 'change', () => {
                    ViewAgenda.renderizar(this.fachada.obterEstado());
                });
            }

            obterPorId('btn-limpar-filtros').addEventListener('click', () => {
                for (const id of ['busca-cliente', 'filtro-profissional', 'filtro-modalidade', 'filtro-status', 'filtro-data']) {
                    obterPorId(id).value = '';
                }
                obterPorId('ordenar-lista').value = 'horario';
                ViewAgenda.renderizar(this.fachada.obterEstado());
            });

            obterPorId('btn-exportar').addEventListener('click', () => this.exportarCsvAgenda());

            obterPorId('grade-horarios-lista').addEventListener('click', evento => {
                const botao = evento.target.closest('button[data-acao="agendar-horario"]');
                if (!botao || botao.disabled) return;
                this.iniciarNovoAgendamentoComContexto({
                    data: botao.dataset.data,
                    horario: botao.dataset.horario,
                    profissionalId: botao.dataset.profissionalId
                });
            });

            obterPorId('lista-reservas').addEventListener('click', evento => this.tratarAcaoAgenda(evento));
        }

        tratarAcaoAgenda(evento) {
            const botao = evento.target.closest('button[data-acao]');
            if (!botao || this.emExecucao) return;
            const item = this.fachada.obterEstado().agendamentos.find(a => a.id === botao.dataset.id);
            if (!item) return;

            switch (botao.dataset.acao) {
                case 'editar':
                    if (this.fachada.obterPagamentoDoAgendamento(item.id)) {
                        this.notificar('Estorne o pagamento registrado antes de editar este agendamento.');
                        return;
                    }
                    this.idEdicaoAgendamento = item.id;
                    ViewFormularioAgendamento.preencherParaEdicao(item, this.fachada.obterEstado());
                    this.roteador.navegar('agendar');
                    obterPorId('nome').focus();
                    break;

                case 'alternar': {
                    const proximoStatus = item.status === 'AGENDADO' ? 'ATENDIDO' : 'AGENDADO';
                    this.executarAcaoAssincrona(async () => {
                        await this.fachada.alterarStatusAgendamento(item.id, proximoStatus);
                        this.notificar(`Situação alterada para ${STATUS_AGENDAMENTO[proximoStatus]}.`);
                    });
                    break;
                }

                case 'cancelar':
                    this.executarAcaoAssincrona(async () => {
                        await this.fachada.alterarStatusAgendamento(item.id, 'CANCELADO');
                        this.notificar('Agendamento cancelado.');
                    });
                    break;

                case 'excluir':
                    if (this.fachada.obterPagamentoDoAgendamento(item.id)) {
                        this.notificar('Estorne o pagamento registrado antes de excluir este agendamento.');
                        return;
                    }
                    ViewModalConfirmacao.abrir({
                        titulo: 'Excluir agendamento?',
                        descricao: `Deseja excluir permanentemente o agendamento de ${item.clienteNome} (${formatarDataBR(item.data)} às ${item.horario})?`,
                        rotuloConfirmar: 'Excluir definitivamente',
                        aoConfirmar: () => {
                            this.executarAcaoAssincrona(async () => {
                                await this.fachada.excluirAgendamento(item.id);
                                if (this.idEdicaoAgendamento === item.id) {
                                    this.idEdicaoAgendamento = null;
                                    ViewFormularioAgendamento.limpar(this.fachada.obterEstado());
                                }
                                this.notificar('Agendamento excluído.');
                            });
                        }
                    });
                    break;
            }
        }

        configurarEventosClientes() {
            const formCliente = obterPorId('form-cliente');
            formCliente.addEventListener('submit', async evento => {
                evento.preventDefault();
                const id = obterPorId('cliente-id').value || null;
                await this.executarAcaoAssincrona(async () => {
                    await this.fachada.salvarCliente({
                        nome: obterPorId('cliente-nome').value,
                        telefone: obterPorId('cliente-telefone').value,
                        email: obterPorId('cliente-email').value,
                        observacoes: obterPorId('cliente-observacoes').value
                    }, id);
                    formCliente.reset();
                    obterPorId('cliente-id').value = '';
                    this.notificar(id ? 'Cliente atualizado.' : 'Cliente cadastrado.');
                }, 'mensagens-cliente', formCliente);
            });

            formCliente.addEventListener('reset', () => {
                obterPorId('cliente-id').value = '';
                limparErrosFormulario('mensagens-cliente', formCliente);
            });

            obterPorId('busca-cadastro').addEventListener('input', () => ViewClientes.renderizar(this.fachada.obterEstado()));

            obterPorId('lista-clientes').addEventListener('click', evento => {
                const botao = evento.target.closest('button[data-acao]');
                if (!botao || this.emExecucao) return;
                const cliente = this.fachada.obterEstado().clientes.find(c => c.id === botao.dataset.id);
                if (!cliente) return;

                switch (botao.dataset.acao) {
                    case 'cliente-agendar':
                        this.iniciarNovoAgendamentoComContexto({ clienteId: cliente.id });
                        break;
                    case 'cliente-historico':
                        ViewClientes.historicoAbertoId = ViewClientes.historicoAbertoId === cliente.id ? null : cliente.id;
                        ViewClientes.renderizar(this.fachada.obterEstado());
                        break;
                    case 'cliente-editar':
                        obterPorId('cliente-id').value = cliente.id;
                        obterPorId('cliente-nome').value = cliente.nome;
                        obterPorId('cliente-telefone').value = cliente.telefone;
                        obterPorId('cliente-email').value = cliente.email || '';
                        obterPorId('cliente-observacoes').value = cliente.observacoes || '';
                        obterPorId('cliente-nome').focus();
                        break;
                    case 'cliente-excluir':
                        ViewModalConfirmacao.abrir({
                            titulo: 'Excluir cliente?',
                            descricao: `Deseja excluir o cadastro de ${cliente.nome}? A exclusão é permitida apenas quando não há agendamentos vinculados.`,
                            rotuloConfirmar: 'Excluir cliente',
                            aoConfirmar: () => {
                                this.executarAcaoAssincrona(async () => {
                                    await this.fachada.excluirCliente(cliente.id);
                                    this.notificar('Cliente excluído.');
                                });
                            }
                        });
                        break;
                }
            });
        }

        configurarEventosServicos() {
            const formServico = obterPorId('form-servico');
            formServico.addEventListener('submit', async evento => {
                evento.preventDefault();
                const id = obterPorId('servico-id').value || null;
                await this.executarAcaoAssincrona(async () => {
                    await this.fachada.salvarServico({
                        nome: obterPorId('servico-nome').value,
                        categoria: obterPorId('servico-categoria').value,
                        precoCentavos: reaisParaCentavos(obterPorId('servico-preco').value),
                        duracaoMinutos: Number(obterPorId('servico-duracao').value)
                    }, id);
                    formServico.reset();
                    obterPorId('servico-id').value = '';
                    this.notificar(id ? 'Serviço atualizado.' : 'Serviço cadastrado.');
                }, 'mensagens-servico', formServico);
            });

            formServico.addEventListener('reset', () => {
                obterPorId('servico-id').value = '';
                limparErrosFormulario('mensagens-servico', formServico);
            });

            obterPorId('busca-servico').addEventListener('input', () => ViewServicos.renderizar(this.fachada.obterEstado()));
            obterPorId('filtro-servico-ativo').addEventListener('change', () => ViewServicos.renderizar(this.fachada.obterEstado()));

            obterPorId('lista-servicos').addEventListener('click', evento => {
                const botao = evento.target.closest('button[data-acao]');
                if (!botao || this.emExecucao) return;
                const servico = this.fachada.obterEstado().servicos.find(s => s.id === botao.dataset.id);
                if (!servico) return;

                if (botao.dataset.acao === 'servico-editar') {
                    obterPorId('servico-id').value = servico.id;
                    obterPorId('servico-nome').value = servico.nome;
                    obterPorId('servico-categoria').value = servico.categoria;
                    obterPorId('servico-preco').value = centavosParaInput(servico.precoCentavos);
                    obterPorId('servico-duracao').value = String(servico.duracaoMinutos);
                    obterPorId('servico-nome').focus();
                } else if (botao.dataset.acao === 'servico-alternar') {
                    this.executarAcaoAssincrona(async () => {
                        await this.fachada.alternarAtivoServico(servico.id);
                        this.notificar(servico.ativo ? 'Serviço desativado.' : 'Serviço reativado.');
                    });
                }
            });
        }

        configurarEventosAdicionais() {
            const formAdicional = obterPorId('form-adicional');
            formAdicional.addEventListener('submit', async evento => {
                evento.preventDefault();
                const id = obterPorId('adicional-id').value || null;
                await this.executarAcaoAssincrona(async () => {
                    await this.fachada.salvarAdicional({
                        nome: obterPorId('adicional-nome').value,
                        precoCentavos: reaisParaCentavos(obterPorId('adicional-preco').value),
                        duracaoMinutos: Number(obterPorId('adicional-duracao').value)
                    }, id);
                    formAdicional.reset();
                    obterPorId('adicional-id').value = '';
                    this.notificar(id ? 'Adicional atualizado.' : 'Adicional cadastrado.');
                }, 'mensagens-adicional', formAdicional);
            });

            formAdicional.addEventListener('reset', () => {
                obterPorId('adicional-id').value = '';
                limparErrosFormulario('mensagens-adicional', formAdicional);
            });

            obterPorId('lista-extras').addEventListener('click', evento => {
                const botao = evento.target.closest('button[data-acao]');
                if (!botao || this.emExecucao) return;
                const extra = this.fachada.obterEstado().adicionais.find(a => a.id === botao.dataset.id);
                if (!extra) return;

                if (botao.dataset.acao === 'adicional-editar') {
                    obterPorId('adicional-id').value = extra.id;
                    obterPorId('adicional-nome').value = extra.nome;
                    obterPorId('adicional-preco').value = centavosParaInput(extra.precoCentavos);
                    obterPorId('adicional-duracao').value = String(extra.duracaoMinutos);
                    obterPorId('adicional-nome').focus();
                } else if (botao.dataset.acao === 'adicional-alternar') {
                    this.executarAcaoAssincrona(async () => {
                        await this.fachada.alternarAtivoAdicional(extra.id);
                        this.notificar(extra.ativo ? 'Adicional desativado.' : 'Adicional reativado.');
                    });
                }
            });
        }

        configurarEventosEquipe() {
            const formEquipe = obterPorId('form-equipe');
            formEquipe.addEventListener('submit', async evento => {
                evento.preventDefault();
                const id = obterPorId('equipe-id').value || null;
                await this.executarAcaoAssincrona(async () => {
                    await this.fachada.salvarProfissional({
                        nome: obterPorId('equipe-nome').value,
                        especialidade: obterPorId('equipe-especialidade').value,
                        categoria: obterPorId('equipe-categoria').value,
                        disponibilidade: obterPorId('equipe-disponibilidade').value
                    }, id);
                    formEquipe.reset();
                    obterPorId('equipe-id').value = '';
                    this.notificar(id ? 'Profissional atualizado.' : 'Profissional cadastrado.');
                }, 'mensagens-equipe', formEquipe);
            });

            formEquipe.addEventListener('reset', () => {
                obterPorId('equipe-id').value = '';
                limparErrosFormulario('mensagens-equipe', formEquipe);
            });

            obterPorId('lista-equipe').addEventListener('click', evento => {
                const botao = evento.target.closest('button[data-acao]');
                if (!botao || this.emExecucao) return;
                const prof = this.fachada.obterEstado().profissionais.find(p => p.id === botao.dataset.id);
                if (!prof) return;

                switch (botao.dataset.acao) {
                    case 'equipe-atendimentos':
                        obterPorId('busca-cliente').value = '';
                        obterPorId('filtro-modalidade').value = '';
                        obterPorId('filtro-status').value = '';
                        obterPorId('filtro-data').value = '';
                        ViewAgenda.atualizarFiltroProfissional(this.fachada.obterEstado().profissionais);
                        obterPorId('filtro-profissional').value = prof.id;
                        ViewAgenda.renderizar(this.fachada.obterEstado());
                        this.roteador.navegar('agenda');
                        break;
                    case 'equipe-editar':
                        obterPorId('equipe-id').value = prof.id;
                        obterPorId('equipe-nome').value = prof.nome;
                        obterPorId('equipe-especialidade').value = prof.especialidade || '';
                        obterPorId('equipe-categoria').value = prof.categoria;
                        obterPorId('equipe-disponibilidade').value = prof.disponibilidade || '';
                        obterPorId('equipe-nome').focus();
                        break;
                    case 'equipe-alternar':
                        this.executarAcaoAssincrona(async () => {
                            await this.fachada.alternarAtivoProfissional(prof.id);
                            this.notificar(prof.ativo ? 'Profissional desativado.' : 'Profissional reativado.');
                        });
                        break;
                    case 'equipe-excluir':
                        ViewModalConfirmacao.abrir({
                            titulo: 'Excluir profissional?',
                            descricao: `Deseja excluir ${prof.nome} da equipe? A exclusão é permitida apenas sem agendamentos vinculados.`,
                            rotuloConfirmar: 'Excluir profissional',
                            aoConfirmar: () => {
                                this.executarAcaoAssincrona(async () => {
                                    await this.fachada.excluirProfissional(prof.id);
                                    this.notificar('Profissional excluído.');
                                });
                            }
                        });
                        break;
                }
            });
        }

        configurarEventosFinanceiro() {
            for (const id of ['fin-data-inicio', 'fin-data-fim', 'fin-forma']) {
                obterPorId(id).addEventListener('change', () => ViewFinanceiro.renderizar(this.fachada.obterEstado()));
            }

            obterPorId('btn-limpar-fin').addEventListener('click', () => {
                obterPorId('fin-data-inicio').value = '';
                obterPorId('fin-data-fim').value = '';
                obterPorId('fin-forma').value = '';
                ViewFinanceiro.renderizar(this.fachada.obterEstado());
            });

            obterPorId('btn-exportar-financeiro').addEventListener('click', () => this.exportarCsvFinanceiro());

            obterPorId('lista-financeiro').addEventListener('click', evento => {
                const botao = evento.target.closest('button[data-acao]');
                if (!botao || this.emExecucao) return;

                if (botao.dataset.acao === 'fin-pagar') {
                    const linha = botao.closest('.linha-cadastro');
                    const select = linha ? linha.querySelector('select[data-forma-select]') : null;
                    const forma = select ? select.value : 'PIX';
                    this.executarAcaoAssincrona(async () => {
                        await this.fachada.registrarPagamento(botao.dataset.id, forma);
                        this.notificar('Pagamento registrado.');
                    });
                } else if (botao.dataset.acao === 'fin-estornar') {
                    const pagamentoId = botao.dataset.id;
                    ViewModalConfirmacao.abrir({
                        titulo: 'Estornar registro de pagamento?',
                        descricao: 'Esta ação remove o registro de pagamento deste atendimento no controle interno. Nenhuma transação bancária real é executada.',
                        rotuloConfirmar: 'Confirmar estorno',
                        aoConfirmar: () => {
                            this.executarAcaoAssincrona(async () => {
                                await this.fachada.removerPagamento(pagamentoId);
                                this.notificar('Registro de pagamento estornado.');
                            });
                        }
                    });
                }
            });
        }

        async iniciar() {
            ViewFormularioAgendamento.montarCategoriasProfissional();
            this.configurarEventos();
            this.aplicarTema(this.preferencias.obterTema());
            obterPorId('data-hoje').textContent = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long' }).format(new Date());

            if (CONFIGURACAO.modoApi === 'http') {
                obterPorId('aviso-origem-dados').textContent = `Conectado à API em ${CONFIGURACAO.apiBaseUrl}.`;
            }

            this.roteador.iniciar();

            this.definirCarregamento(true);
            try {
                await this.fachada.carregarTudo();
                this.armazenamentoDisponivel = true;
                ViewFormularioAgendamento.limpar(this.fachada.obterEstado());
                this.renderizarTudo();
            } catch (erro) {
                this.armazenamentoDisponivel = false;
                const prefixo = CONFIGURACAO.modoApi === 'http' ? 'API indisponível' : 'Armazenamento indisponível';
                const mensagem = erro instanceof ErroAplicacao ? erro.message : `${prefixo}.`;
                this.notificar(`${prefixo}: ${mensagem}`);
                this.renderizarTudo();
            } finally {
                this.definirCarregamento(false);
            }
        }
    }

    function iniciarAplicacao() {
        const adaptadorApi = criarAdaptadorApi(CONFIGURACAO);
        const fachada = new FachadaBarbearia(adaptadorApi);
        const preferencias = new RepositorioPreferencias(obterArmazenamentoSeguro(), CONFIGURACAO.chavesArmazenamento.tema);
        const controlador = new ControladorAplicacao(fachada, preferencias);
        controlador.iniciar();
    }

    iniciarAplicacao();
})();
