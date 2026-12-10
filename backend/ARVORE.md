# Árvore completa do backend

Árvore dos arquivos versionados e fontes da aplicação; `target/` foi omitido por conter artefatos gerados.

```text
backend/
├── .mvn/
│   └── wrapper/
│       └── maven-wrapper.properties
├── config/
│   ├── checkstyle/
│   │   └── checkstyle.xml
│   ├── pmd/
│   │   └── pmd-ruleset.xml
│   └── spotbugs/
│       └── spotbugs-exclude.xml
├── src/
│   ├── main/
│   │   ├── java/
│   │   │   └── br/
│   │   │       └── com/
│   │   │           └── ferroenavalha/
│   │   │               ├── agendamento/
│   │   │               │   ├── application/
│   │   │               │   │   ├── AgendamentoService.java
│   │   │               │   │   ├── ComandoAgendamento.java
│   │   │               │   │   ├── FiltroAgendamento.java
│   │   │               │   │   ├── VerificadorPagamentoAgendamento.java
│   │   │               │   │   └── VerificadorVinculosAgendamentoAdapter.java
│   │   │               │   ├── controller/
│   │   │               │   │   ├── AgendamentoController.java
│   │   │               │   │   ├── AgendamentoRequest.java
│   │   │               │   │   ├── AgendamentoResponse.java
│   │   │               │   │   └── AtualizarStatusRequest.java
│   │   │               │   ├── domain/
│   │   │               │   │   ├── specification/
│   │   │               │   │   │   ├── EspecificacaoDentroDoExpediente.java
│   │   │               │   │   │   ├── EspecificacaoDisponibilidade.java
│   │   │               │   │   │   └── EspecificacaoSemSobreposicao.java
│   │   │               │   │   ├── strategy/
│   │   │               │   │   │   ├── PoliticaCalculoAgendamento.java
│   │   │               │   │   │   └── PoliticaCalculoPadraoBarbearia.java
│   │   │               │   │   ├── Agendamento.java
│   │   │               │   │   ├── DadosAgendamento.java
│   │   │               │   │   ├── FabricaAgendamento.java
│   │   │               │   │   ├── ModalidadeAtendimento.java
│   │   │               │   │   ├── SnapshotAdicional.java
│   │   │               │   │   └── StatusAgendamento.java
│   │   │               │   ├── infrastructure/
│   │   │               │   │   └── AgendamentoRepositoryMemoria.java
│   │   │               │   └── repository/
│   │   │               │       └── AgendamentoRepository.java
│   │   │               ├── cliente/
│   │   │               │   ├── application/
│   │   │               │   │   ├── ClienteService.java
│   │   │               │   │   └── VerificadorVinculosCliente.java
│   │   │               │   ├── controller/
│   │   │               │   │   ├── ClienteController.java
│   │   │               │   │   ├── ClienteRequest.java
│   │   │               │   │   └── ClienteResponse.java
│   │   │               │   ├── domain/
│   │   │               │   │   └── Cliente.java
│   │   │               │   ├── infrastructure/
│   │   │               │   │   └── ClienteRepositoryMemoria.java
│   │   │               │   └── repository/
│   │   │               │       └── ClienteRepository.java
│   │   │               ├── compartilhado/
│   │   │               │   ├── application/
│   │   │               │   │   └── SincronizadorOperacoes.java
│   │   │               │   ├── controller/
│   │   │               │   │   └── TratadorGlobalExcecoes.java
│   │   │               │   ├── domain/
│   │   │               │   │   ├── CodigoErro.java
│   │   │               │   │   ├── ConflitoNegocioException.java
│   │   │               │   │   ├── DetalheErro.java
│   │   │               │   │   ├── Dinheiro.java
│   │   │               │   │   ├── Duracao.java
│   │   │               │   │   ├── Email.java
│   │   │               │   │   ├── ExcecaoDominio.java
│   │   │               │   │   ├── IntervaloHorario.java
│   │   │               │   │   ├── RecursoNaoEncontradoException.java
│   │   │               │   │   ├── RegraExpediente.java
│   │   │               │   │   ├── Telefone.java
│   │   │               │   │   ├── TextoNormalizado.java
│   │   │               │   │   └── ValidacaoException.java
│   │   │               │   ├── dto/
│   │   │               │   │   ├── ErroDetalheResponse.java
│   │   │               │   │   └── ErroResponse.java
│   │   │               │   └── infrastructure/
│   │   │               │       └── SincronizadorOperacoesCriticas.java
│   │   │               ├── configuracao/
│   │   │               │   └── ConfiguracaoDominio.java
│   │   │               ├── financeiro/
│   │   │               │   ├── application/
│   │   │               │   │   └── FinanceiroService.java
│   │   │               │   ├── controller/
│   │   │               │   │   ├── FinanceiroController.java
│   │   │               │   │   └── ResumoFinanceiroResponse.java
│   │   │               │   └── domain/
│   │   │               │       ├── CalculadoraFinanceira.java
│   │   │               │       └── ResumoFinanceiro.java
│   │   │               ├── pagamento/
│   │   │               │   ├── application/
│   │   │               │   │   ├── PagamentoService.java
│   │   │               │   │   └── VerificadorPagamentoAdapter.java
│   │   │               │   ├── controller/
│   │   │               │   │   ├── PagamentoController.java
│   │   │               │   │   ├── PagamentoRequest.java
│   │   │               │   │   └── PagamentoResponse.java
│   │   │               │   ├── domain/
│   │   │               │   │   ├── FormaPagamento.java
│   │   │               │   │   └── Pagamento.java
│   │   │               │   ├── infrastructure/
│   │   │               │   │   └── PagamentoRepositoryMemoria.java
│   │   │               │   └── repository/
│   │   │               │       └── PagamentoRepository.java
│   │   │               ├── profissional/
│   │   │               │   ├── application/
│   │   │               │   │   ├── ProfissionalService.java
│   │   │               │   │   └── VerificadorVinculosProfissional.java
│   │   │               │   ├── controller/
│   │   │               │   │   ├── ProfissionalController.java
│   │   │               │   │   ├── ProfissionalCreateRequest.java
│   │   │               │   │   ├── ProfissionalResponse.java
│   │   │               │   │   └── ProfissionalUpdateRequest.java
│   │   │               │   ├── domain/
│   │   │               │   │   ├── CategoriaProfissional.java
│   │   │               │   │   └── Profissional.java
│   │   │               │   ├── infrastructure/
│   │   │               │   │   └── ProfissionalRepositoryMemoria.java
│   │   │               │   └── repository/
│   │   │               │       └── ProfissionalRepository.java
│   │   │               ├── servico/
│   │   │               │   ├── application/
│   │   │               │   │   ├── AdicionalService.java
│   │   │               │   │   └── ServicoService.java
│   │   │               │   ├── controller/
│   │   │               │   │   ├── AdicionalController.java
│   │   │               │   │   ├── AdicionalCreateRequest.java
│   │   │               │   │   ├── AdicionalResponse.java
│   │   │               │   │   ├── AdicionalUpdateRequest.java
│   │   │               │   │   ├── ServicoController.java
│   │   │               │   │   ├── ServicoCreateRequest.java
│   │   │               │   │   ├── ServicoResponse.java
│   │   │               │   │   └── ServicoUpdateRequest.java
│   │   │               │   ├── domain/
│   │   │               │   │   ├── Adicional.java
│   │   │               │   │   ├── CategoriaServico.java
│   │   │               │   │   └── Servico.java
│   │   │               │   ├── infrastructure/
│   │   │               │   │   ├── AdicionalRepositoryMemoria.java
│   │   │               │   │   └── ServicoRepositoryMemoria.java
│   │   │               │   └── repository/
│   │   │               │       ├── AdicionalRepository.java
│   │   │               │       └── ServicoRepository.java
│   │   │               └── FerroENavalhaApplication.java
│   │   └── resources/
│   │       └── application.properties
│   └── test/
│       └── java/
│           └── br/
│               └── com/
│                   └── ferroenavalha/
│                       ├── agendamento/
│                       │   └── domain/
│                       │       └── SnapshotAdicionalTest.java
│                       ├── arquitetura/
│                       │   └── ArquiteturaModularTest.java
│                       ├── compartilhado/
│                       │   ├── domain/
│                       │   │   ├── DinheiroTest.java
│                       │   │   ├── DuracaoTest.java
│                       │   │   ├── EmailTest.java
│                       │   │   ├── IntervaloHorarioTest.java
│                       │   │   ├── RecursoNaoEncontradoExceptionTest.java
│                       │   │   └── TextoNormalizadoTest.java
│                       │   └── infrastructure/
│                       │       └── SincronizadorOperacoesCriticasTest.java
│                       └── integracao/
│                           └── ApiHttpIntegrationTest.java
├── AGENTS.md
├── ARVORE.md
├── mvnw
├── mvnw.cmd
├── pom.xml
└── README.md
```

Total: 112 arquivos e 68 diretórios (sem `target/`).
