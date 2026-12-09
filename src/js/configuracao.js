/* ==========================================================================
   CONFIGURAÇÃO CENTRALIZADA, ENUMS, CATÁLOGOS INICIAIS E ERROS DE DOMÍNIO
   Todos os valores monetários são representados em centavos inteiros.
   ========================================================================== */

const CONFIGURACAO = Object.freeze({
    modoApi: 'local', // 'local' | 'http' (sem fallback automático para localStorage em modo HTTP)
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
