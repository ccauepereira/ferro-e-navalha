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
