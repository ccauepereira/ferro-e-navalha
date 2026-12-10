# Inventário de classes Java do backend

Organizado pelo percurso de leitura: inicialização e HTTP, casos de uso, domínio, persistência/configuração e testes. Para cada tipo, os métodos, componentes e imports foram extraídos do código atual.

**Total: 101 arquivos Java:** 91 de produção e 10 de teste.

## Critério da auditoria de complexidade

**Classificação geral: MANTER, exceto a configuração CORS removida.** O componente CORS era desnecessário porque a aplicação agora entrega UI e API na mesma origem, e a URL relativa da API não permitia usar a configuração CORS para uma UI separada. Não foi encontrada outra classe comprovadamente sem uso ou duplicada que pudesse ser removida sem perder uma fronteira HTTP, regra de domínio, contrato de persistência, comportamento de teste ou separação de módulos. DTOs de entrada/saída têm formatos diferentes; as interfaces de repositório desacoplam os services da persistência; adaptadores cruzam módulos; as especificações e a política de cálculo isolam regras reutilizadas/substituíveis. Não se adicionaram abstrações genéricas. Cada tipo listado herda MANTER pelo seu papel explícito.

## `FerroENavalhaApplication`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/FerroENavalhaApplication.java`](../../backend/src/main/java/br/com/ferroenavalha/FerroENavalhaApplication.java)
- **Tipo e pacote:** `class` · `br.com.ferroenavalha`
- **Classificação:** MANTER — Ponto de entrada que inicia o contexto Spring Boot e o servidor HTTP.
- **Métodos:**
  - `main(String[] args)` — inicia a aplicação Spring Boot.
- **Dependências/imports:** `org.springframework.boot.SpringApplication`; `org.springframework.boot.autoconfigure.SpringBootApplication`.
- **Conceitos envolvidos:** class, anotações/HTTP Spring conforme imports acima.
- **Pergunta para defesa:** Qual regra ou contrato esta classe representa e qual camada a chama?

## `AgendamentoService`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/agendamento/application/AgendamentoService.java`](../../backend/src/main/java/br/com/ferroenavalha/agendamento/application/AgendamentoService.java)
- **Tipo e pacote:** `class` · `br.com.ferroenavalha.agendamento.application`
- **Classificação:** MANTER — Coordena um caso de uso ou faz a ponte de um contrato entre módulos.
- **Métodos:**
  - `construtor(AgendamentoRepository agendamentoRepository, ClienteRepository clienteRepository, ProfissionalRepository profissionalRepository, ServicoRepository servicoRepository, AdicionalRepository adicionalRepository, VerificadorPagamentoAgendamento verificadorPagamento, SincronizadorOperacoes sincronizador, FabricaAgendamento fabricaAgendamento, List<EspecificacaoDisponibilidade> especificacoesDisponibilidade, Clock clock)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `listar(FiltroAgendamento filtro)` — consulta e devolve registros ou dados calculados.
  - `buscarPorId(String id)` — consulta e devolve registros ou dados calculados.
  - `criar(ComandoAgendamento comando)` — cria/guarda o registro após aplicar as regras da operação.
  - `atualizar(String id, ComandoAgendamento comando)` — aplica a mudança depois de validar o estado atual.
  - `alterarStatus(String id, StatusAgendamento novoStatus)` — aplica a mudança depois de validar o estado atual.
  - `excluir(String id)` — remove o registro respeitando vínculos e invariantes.
  - `montarEValidar(ComandoAgendamento comando, Agendamento anterior)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `resolverAdicionais(List<String> adicionaisIds)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `validarDisponibilidade(Agendamento candidato)` — avalia uma regra e informa ou lança a violação correspondente.
- **Dependências/imports:** `br.com.ferroenavalha.agendamento.domain.Agendamento`; `br.com.ferroenavalha.agendamento.domain.FabricaAgendamento`; `br.com.ferroenavalha.agendamento.domain.StatusAgendamento`; `br.com.ferroenavalha.agendamento.domain.specification.EspecificacaoDisponibilidade`; `br.com.ferroenavalha.agendamento.repository.AgendamentoRepository`; `br.com.ferroenavalha.cliente.repository.ClienteRepository`; `br.com.ferroenavalha.compartilhado.application.SincronizadorOperacoes`; `br.com.ferroenavalha.compartilhado.domain.CodigoErro`; `br.com.ferroenavalha.compartilhado.domain.ConflitoNegocioException`; `br.com.ferroenavalha.compartilhado.domain.RecursoNaoEncontradoException`; `br.com.ferroenavalha.compartilhado.domain.TextoNormalizado`; `br.com.ferroenavalha.profissional.domain.Profissional`; `br.com.ferroenavalha.profissional.repository.ProfissionalRepository`; `br.com.ferroenavalha.servico.domain.Adicional`; `br.com.ferroenavalha.servico.domain.Servico`; `br.com.ferroenavalha.servico.repository.AdicionalRepository`; `br.com.ferroenavalha.servico.repository.ServicoRepository`; `java.time.Clock`; `java.time.LocalDate`; `java.util.ArrayList`; `java.util.LinkedHashSet`; `java.util.List`; `java.util.Objects`; `java.util.Set`; `org.springframework.stereotype.Service`.
- **Conceitos envolvidos:** class, caso de uso, injeção de dependências, anotações/HTTP Spring conforme imports acima.
- **Pergunta para defesa:** Qual caso de uso este service coordena e quais contratos ele recebe?

## `ComandoAgendamento`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/agendamento/application/ComandoAgendamento.java`](../../backend/src/main/java/br/com/ferroenavalha/agendamento/application/ComandoAgendamento.java)
- **Tipo e pacote:** `record` · `br.com.ferroenavalha.agendamento.application`
- **Classificação:** MANTER — Coordena um caso de uso ou faz a ponte de um contrato entre módulos.
- **Componentes do record:** `DadosAgendamento dados`; `String servicoId`; `String profissionalId`; `List<String> adicionaisIds`.
- **Métodos:**
  - `ComandoAgendamento(DadosAgendamento dados, String servicoId, String profissionalId, List<String> adicionaisIds)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
- **Dependências/imports:** `br.com.ferroenavalha.agendamento.domain.DadosAgendamento`; `java.util.List`; `java.util.Objects`.
- **Conceitos envolvidos:** record, caso de uso, injeção de dependências, imutabilidade superficial, tipos de dados.
- **Pergunta para defesa:** O tipo é request, response, comando ou filtro? Por que seus campos diferem dos tipos próximos?

## `FiltroAgendamento`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/agendamento/application/FiltroAgendamento.java`](../../backend/src/main/java/br/com/ferroenavalha/agendamento/application/FiltroAgendamento.java)
- **Tipo e pacote:** `record` · `br.com.ferroenavalha.agendamento.application`
- **Classificação:** MANTER — Coordena um caso de uso ou faz a ponte de um contrato entre módulos.
- **Componentes do record:** `LocalDate data`; `StatusAgendamento status`; `ModalidadeAtendimento modalidade`; `String profissionalId`; `String busca`.
- **Métodos:**
  - `FiltroAgendamento(LocalDate data, StatusAgendamento status, ModalidadeAtendimento modalidade, String profissionalId, String busca)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
- **Dependências/imports:** `br.com.ferroenavalha.agendamento.domain.ModalidadeAtendimento`; `br.com.ferroenavalha.agendamento.domain.StatusAgendamento`; `java.time.LocalDate`.
- **Conceitos envolvidos:** record, caso de uso, injeção de dependências, imutabilidade superficial, tipos de dados.
- **Pergunta para defesa:** O tipo é request, response, comando ou filtro? Por que seus campos diferem dos tipos próximos?

## `VerificadorPagamentoAgendamento`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/agendamento/application/VerificadorPagamentoAgendamento.java`](../../backend/src/main/java/br/com/ferroenavalha/agendamento/application/VerificadorPagamentoAgendamento.java)
- **Tipo e pacote:** `interface` · `br.com.ferroenavalha.agendamento.application`
- **Classificação:** MANTER — Coordena um caso de uso ou faz a ponte de um contrato entre módulos.
- **Métodos:** contrato declarativo; ver assinaturas no arquivo.
- **Dependências/imports:** nenhum import explícito..
- **Conceitos envolvidos:** interface, caso de uso, injeção de dependências.
- **Pergunta para defesa:** Qual regra ou contrato esta classe representa e qual camada a chama?

## `VerificadorVinculosAgendamentoAdapter`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/agendamento/application/VerificadorVinculosAgendamentoAdapter.java`](../../backend/src/main/java/br/com/ferroenavalha/agendamento/application/VerificadorVinculosAgendamentoAdapter.java)
- **Tipo e pacote:** `class` · `br.com.ferroenavalha.agendamento.application`
- **Classificação:** MANTER — Coordena um caso de uso ou faz a ponte de um contrato entre módulos.
- **Métodos:**
  - `construtor(AgendamentoRepository agendamentoRepository)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `possuiAgendamentosParaCliente(String clienteId)` — responde à condição indicada pelo nome.
  - `possuiAgendamentosParaProfissional(String profissionalId)` — responde à condição indicada pelo nome.
  - `possuiAgendamentosPendentesParaProfissional(String profissionalId)` — responde à condição indicada pelo nome.
- **Dependências/imports:** `br.com.ferroenavalha.agendamento.repository.AgendamentoRepository`; `br.com.ferroenavalha.cliente.application.VerificadorVinculosCliente`; `br.com.ferroenavalha.profissional.application.VerificadorVinculosProfissional`; `java.util.Objects`; `org.springframework.stereotype.Component`.
- **Conceitos envolvidos:** class, caso de uso, injeção de dependências, anotações/HTTP Spring conforme imports acima.
- **Pergunta para defesa:** Qual regra ou contrato esta classe representa e qual camada a chama?

## `AgendamentoController`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/agendamento/controller/AgendamentoController.java`](../../backend/src/main/java/br/com/ferroenavalha/agendamento/controller/AgendamentoController.java)
- **Tipo e pacote:** `class` · `br.com.ferroenavalha.agendamento.controller`
- **Classificação:** MANTER — Recebe HTTP, converte requests em chamadas de aplicação e devolve responses/status.
- **Métodos:**
  - `construtor(AgendamentoService agendamentoService)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `listar(@RequestParam(required = false) LocalDate data, @RequestParam(required = false) StatusAgendamento status, @RequestParam(required = false) ModalidadeAtendimento modalidade, @RequestParam(required = false) String profissionalId, @RequestParam(required = false) String busca)` — consulta e devolve registros ou dados calculados.
  - `buscarPorId(@PathVariable String id)` — consulta e devolve registros ou dados calculados.
  - `criar(@Valid @RequestBody AgendamentoRequest requisicao)` — cria/guarda o registro após aplicar as regras da operação.
  - `atualizar(@PathVariable String id, @Valid @RequestBody AgendamentoRequest requisicao)` — aplica a mudança depois de validar o estado atual.
  - `alterarStatus(@PathVariable String id, @Valid @RequestBody AtualizarStatusRequest requisicao)` — aplica a mudança depois de validar o estado atual.
  - `excluir(@PathVariable String id)` — remove o registro respeitando vínculos e invariantes.
- **Dependências/imports:** `br.com.ferroenavalha.agendamento.application.AgendamentoService`; `br.com.ferroenavalha.agendamento.application.FiltroAgendamento`; `br.com.ferroenavalha.agendamento.domain.ModalidadeAtendimento`; `br.com.ferroenavalha.agendamento.domain.StatusAgendamento`; `jakarta.validation.Valid`; `java.time.LocalDate`; `java.util.List`; `org.springframework.http.HttpStatus`; `org.springframework.http.ResponseEntity`; `org.springframework.web.bind.annotation.DeleteMapping`; `org.springframework.web.bind.annotation.GetMapping`; `org.springframework.web.bind.annotation.PatchMapping`; `org.springframework.web.bind.annotation.PathVariable`; `org.springframework.web.bind.annotation.PostMapping`; `org.springframework.web.bind.annotation.PutMapping`; `org.springframework.web.bind.annotation.RequestBody`; `org.springframework.web.bind.annotation.RequestMapping`; `org.springframework.web.bind.annotation.RequestParam`; `org.springframework.web.bind.annotation.RestController`.
- **Conceitos envolvidos:** class, Spring MVC, DTO, HTTP, anotações/HTTP Spring conforme imports acima.
- **Pergunta para defesa:** Qual rota ou verbo chega aqui e como este método mantém a regra fora do Controller?

## `AgendamentoRequest`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/agendamento/controller/AgendamentoRequest.java`](../../backend/src/main/java/br/com/ferroenavalha/agendamento/controller/AgendamentoRequest.java)
- **Tipo e pacote:** `record` · `br.com.ferroenavalha.agendamento.controller`
- **Classificação:** MANTER — Recebe HTTP, converte requests em chamadas de aplicação e devolve responses/status.
- **Componentes do record:** `String clienteId`; `@NotBlank @Size(max = 100) String clienteNome`; `@Size(max = 24) String telefone`; `@NotBlank String servicoId`; `@NotNull CategoriaProfissional categoriaProfissional`; `String profissionalId`; `@UniqueElements List<@NotBlank String> adicionaisIds`; `@NotNull @Min(1) @Max(5) Integer quantidade`; `@NotNull @Min(0) @Max(5) Integer prioridade`; `@NotNull ModalidadeAtendimento modalidade`; `@NotNull @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate data`; `@NotNull @JsonFormat(pattern = "HH:mm") LocalTime horario`; `@Size(max = 500) String observacoes`.
- **Métodos:**
  - `AgendamentoRequest(String clienteId, @NotBlank @Size(max = 100) String clienteNome, @Size(max = 24) String telefone, @NotBlank String servicoId, @NotNull CategoriaProfissional categoriaProfissional, String profissionalId, @UniqueElements List<@NotBlank String> adicionaisIds, @NotNull @Min(1) @Max(5) Integer quantidade, @NotNull @Min(0) @Max(5) Integer prioridade, @NotNull ModalidadeAtendimento modalidade, @NotNull @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate data, @NotNull @JsonFormat(pattern = "HH:mm") LocalTime horario, @Size(max = 500) String observacoes)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `paraComando()` — mapeia os campos para o tipo da próxima camada.
- **Dependências/imports:** `br.com.ferroenavalha.agendamento.application.ComandoAgendamento`; `br.com.ferroenavalha.agendamento.domain.DadosAgendamento`; `br.com.ferroenavalha.agendamento.domain.ModalidadeAtendimento`; `br.com.ferroenavalha.profissional.domain.CategoriaProfissional`; `jakarta.validation.constraints.Max`; `jakarta.validation.constraints.Min`; `jakarta.validation.constraints.NotBlank`; `jakarta.validation.constraints.NotNull`; `jakarta.validation.constraints.Size`; `java.time.LocalDate`; `java.time.LocalTime`; `java.util.List`; `org.hibernate.validator.constraints.UniqueElements`; `org.springframework.format.annotation.DateTimeFormat`; `com.fasterxml.jackson.annotation.JsonFormat`.
- **Conceitos envolvidos:** record, Spring MVC, DTO, HTTP, anotações/HTTP Spring conforme imports acima, imutabilidade superficial, tipos de dados.
- **Pergunta para defesa:** O tipo é request, response, comando ou filtro? Por que seus campos diferem dos tipos próximos?

## `AgendamentoResponse`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/agendamento/controller/AgendamentoResponse.java`](../../backend/src/main/java/br/com/ferroenavalha/agendamento/controller/AgendamentoResponse.java)
- **Tipo e pacote:** `record` · `br.com.ferroenavalha.agendamento.controller`
- **Classificação:** MANTER — Recebe HTTP, converte requests em chamadas de aplicação e devolve responses/status.
- **Componentes do record:** `String id`; `String clienteId`; `String clienteNome`; `String telefone`; `String servicoId`; `String servicoNome`; `CategoriaProfissional categoriaProfissional`; `String profissionalId`; `String profissionalNome`; `List<String> adicionaisIds`; `List<String> adicionaisNomes`; `int quantidade`; `int prioridade`; `ModalidadeAtendimento modalidade`; `LocalDate data`; `String horario`; `String observacoes`; `int duracaoMinutos`; `long valorCentavos`; `StatusAgendamento status`; `long criadoEm`; `long atualizadoEm`.
- **Métodos:**
  - `AgendamentoResponse(String id, String clienteId, String clienteNome, String telefone, String servicoId, String servicoNome, CategoriaProfissional categoriaProfissional, String profissionalId, String profissionalNome, List<String> adicionaisIds, List<String> adicionaisNomes, int quantidade, int prioridade, ModalidadeAtendimento modalidade, LocalDate data, String horario, String observacoes, int duracaoMinutos, long valorCentavos, StatusAgendamento status, long criadoEm, long atualizadoEm)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `de(Agendamento agendamento)` — mapeia os campos para o tipo da próxima camada.
- **Dependências/imports:** `br.com.ferroenavalha.agendamento.domain.Agendamento`; `br.com.ferroenavalha.agendamento.domain.ModalidadeAtendimento`; `br.com.ferroenavalha.agendamento.domain.StatusAgendamento`; `br.com.ferroenavalha.profissional.domain.CategoriaProfissional`; `java.time.LocalDate`; `java.util.List`.
- **Conceitos envolvidos:** record, Spring MVC, DTO, HTTP, imutabilidade superficial, tipos de dados.
- **Pergunta para defesa:** O tipo é request, response, comando ou filtro? Por que seus campos diferem dos tipos próximos?

## `AtualizarStatusRequest`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/agendamento/controller/AtualizarStatusRequest.java`](../../backend/src/main/java/br/com/ferroenavalha/agendamento/controller/AtualizarStatusRequest.java)
- **Tipo e pacote:** `record` · `br.com.ferroenavalha.agendamento.controller`
- **Classificação:** MANTER — Recebe HTTP, converte requests em chamadas de aplicação e devolve responses/status.
- **Componentes do record:** `@NotNull StatusAgendamento status`.
- **Métodos:**
  - `AtualizarStatusRequest(@NotNull StatusAgendamento status)` — aplica a mudança depois de validar o estado atual.
- **Dependências/imports:** `br.com.ferroenavalha.agendamento.domain.StatusAgendamento`; `jakarta.validation.constraints.NotNull`.
- **Conceitos envolvidos:** record, Spring MVC, DTO, HTTP, imutabilidade superficial, tipos de dados.
- **Pergunta para defesa:** O tipo é request, response, comando ou filtro? Por que seus campos diferem dos tipos próximos?

## `Agendamento`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/agendamento/domain/Agendamento.java`](../../backend/src/main/java/br/com/ferroenavalha/agendamento/domain/Agendamento.java)
- **Tipo e pacote:** `class` · `br.com.ferroenavalha.agendamento.domain`
- **Classificação:** MANTER — Modela estado, vocabulário ou regra de negócio independente do transporte HTTP.
- **Métodos:**
  - `alterarStatus(StatusAgendamento novoStatus, boolean possuiPagamento)` — aplica a mudança depois de validar o estado atual.
  - `intervaloHorario()` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `comStatusProjetado(StatusAgendamento statusProjetado)` — devolve uma cópia/visão sem expor diretamente o estado interno.
  - `copiar()` — devolve uma cópia/visão sem expor diretamente o estado interno.
  - `correspondeABusca(String termoNormalizado)` — responde à condição indicada pelo nome.
  - `adicionaisIds()` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `adicionaisNomes()` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `id()` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `clienteId()` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `clienteNome()` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `telefone()` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `servicoId()` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `servicoNome()` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `categoriaProfissional()` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `profissionalId()` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `profissionalNome()` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `adicionais()` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `quantidade()` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `prioridade()` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `modalidade()` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `data()` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `horario()` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `observacoes()` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `duracao()` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `valor()` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `status()` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `criadoEm()` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `atualizadoEm()` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
- **Dependências/imports:** `br.com.ferroenavalha.compartilhado.domain.Dinheiro`; `br.com.ferroenavalha.compartilhado.domain.Duracao`; `br.com.ferroenavalha.compartilhado.domain.IntervaloHorario`; `br.com.ferroenavalha.compartilhado.domain.Telefone`; `br.com.ferroenavalha.compartilhado.domain.TextoNormalizado`; `br.com.ferroenavalha.profissional.domain.CategoriaProfissional`; `java.time.LocalDate`; `java.time.LocalTime`; `java.util.List`; `java.util.Objects`.
- **Conceitos envolvidos:** class, encapsulamento, regra de domínio.
- **Pergunta para defesa:** Qual regra ou contrato esta classe representa e qual camada a chama?

## `DadosAgendamento`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/agendamento/domain/DadosAgendamento.java`](../../backend/src/main/java/br/com/ferroenavalha/agendamento/domain/DadosAgendamento.java)
- **Tipo e pacote:** `record` · `br.com.ferroenavalha.agendamento.domain`
- **Classificação:** MANTER — Modela estado, vocabulário ou regra de negócio independente do transporte HTTP.
- **Componentes do record:** `String clienteId`; `String clienteNome`; `String telefone`; `CategoriaProfissional categoriaProfissional`; `int quantidade`; `int prioridade`; `ModalidadeAtendimento modalidade`; `LocalDate data`; `LocalTime horario`; `String observacoes`.
- **Métodos:**
  - `DadosAgendamento(String clienteId, String clienteNome, String telefone, CategoriaProfissional categoriaProfissional, int quantidade, int prioridade, ModalidadeAtendimento modalidade, LocalDate data, LocalTime horario, String observacoes)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
- **Dependências/imports:** `br.com.ferroenavalha.profissional.domain.CategoriaProfissional`; `java.time.LocalDate`; `java.time.LocalTime`.
- **Conceitos envolvidos:** record, encapsulamento, regra de domínio, imutabilidade superficial, tipos de dados.
- **Pergunta para defesa:** O tipo é request, response, comando ou filtro? Por que seus campos diferem dos tipos próximos?

## `FabricaAgendamento`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/agendamento/domain/FabricaAgendamento.java`](../../backend/src/main/java/br/com/ferroenavalha/agendamento/domain/FabricaAgendamento.java)
- **Tipo e pacote:** `class` · `br.com.ferroenavalha.agendamento.domain`
- **Classificação:** MANTER — Modela estado, vocabulário ou regra de negócio independente do transporte HTTP.
- **Métodos:**
  - `construtor(PoliticaCalculoAgendamento politicaCalculo)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `criar(DadosAgendamento dados, Servico servico, Profissional profissional, List<Adicional> adicionais, LocalDate dataAtual, Agendamento anterior)` — cria/guarda o registro após aplicar as regras da operação.
  - `validarRegrasEntrada(DadosAgendamento dados, Servico servico, Profissional profissional, List<Adicional> adicionais, LocalDate dataAtual, Agendamento anterior)` — avalia uma regra e informa ou lança a violação correspondente.
  - `validarCamposBasicos(DadosAgendamento dados, LocalDate dataAtual, Agendamento anterior, List<DetalheErro> erros)` — avalia uma regra e informa ou lança a violação correspondente.
  - `validarReferenciasAtivas(DadosAgendamento dados, Servico servico, Profissional profissional, List<Adicional> adicionais, Agendamento anterior, List<DetalheErro> erros)` — avalia uma regra e informa ou lança a violação correspondente.
  - `deduplicar(List<Adicional> adicionais)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `normalizarIdOpcional(String id)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
- **Dependências/imports:** `br.com.ferroenavalha.agendamento.domain.strategy.PoliticaCalculoAgendamento`; `br.com.ferroenavalha.compartilhado.domain.DetalheErro`; `br.com.ferroenavalha.compartilhado.domain.Dinheiro`; `br.com.ferroenavalha.compartilhado.domain.Duracao`; `br.com.ferroenavalha.compartilhado.domain.RegraExpediente`; `br.com.ferroenavalha.compartilhado.domain.Telefone`; `br.com.ferroenavalha.compartilhado.domain.TextoNormalizado`; `br.com.ferroenavalha.compartilhado.domain.ValidacaoException`; `br.com.ferroenavalha.profissional.domain.Profissional`; `br.com.ferroenavalha.servico.domain.Adicional`; `br.com.ferroenavalha.servico.domain.Servico`; `java.time.LocalDate`; `java.time.LocalTime`; `java.util.ArrayList`; `java.util.LinkedHashMap`; `java.util.List`; `java.util.Map`; `java.util.Objects`; `java.util.UUID`.
- **Conceitos envolvidos:** class, encapsulamento, regra de domínio.
- **Pergunta para defesa:** Quais invariantes precisam estar válidas antes que o agregado seja criado?

## `ModalidadeAtendimento`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/agendamento/domain/ModalidadeAtendimento.java`](../../backend/src/main/java/br/com/ferroenavalha/agendamento/domain/ModalidadeAtendimento.java)
- **Tipo e pacote:** `enum` · `br.com.ferroenavalha.agendamento.domain`
- **Classificação:** MANTER — Modela estado, vocabulário ou regra de negócio independente do transporte HTTP.
- **Membros:** constantes que limitam os valores aceitos pelo domínio/contrato.
- **Dependências/imports:** nenhum import explícito..
- **Conceitos envolvidos:** enum, encapsulamento, regra de domínio.
- **Pergunta para defesa:** Qual regra ou contrato esta classe representa e qual camada a chama?

## `SnapshotAdicional`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/agendamento/domain/SnapshotAdicional.java`](../../backend/src/main/java/br/com/ferroenavalha/agendamento/domain/SnapshotAdicional.java)
- **Tipo e pacote:** `record` · `br.com.ferroenavalha.agendamento.domain`
- **Classificação:** MANTER — Modela estado, vocabulário ou regra de negócio independente do transporte HTTP.
- **Componentes do record:** `String id`; `String nome`; `Dinheiro preco`; `Duracao duracao`.
- **Métodos:**
  - `SnapshotAdicional(String id, String nome, Dinheiro preco, Duracao duracao)` — devolve uma cópia/visão sem expor diretamente o estado interno.
  - `de(Adicional adicional)` — mapeia os campos para o tipo da próxima camada.
- **Dependências/imports:** `br.com.ferroenavalha.compartilhado.domain.Dinheiro`; `br.com.ferroenavalha.compartilhado.domain.Duracao`; `br.com.ferroenavalha.servico.domain.Adicional`; `java.util.Objects`.
- **Conceitos envolvidos:** record, encapsulamento, regra de domínio, imutabilidade superficial, tipos de dados.
- **Pergunta para defesa:** O tipo é request, response, comando ou filtro? Por que seus campos diferem dos tipos próximos?

## `StatusAgendamento`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/agendamento/domain/StatusAgendamento.java`](../../backend/src/main/java/br/com/ferroenavalha/agendamento/domain/StatusAgendamento.java)
- **Tipo e pacote:** `enum` · `br.com.ferroenavalha.agendamento.domain`
- **Classificação:** MANTER — Modela estado, vocabulário ou regra de negócio independente do transporte HTTP.
- **Métodos:**
  - `validarTransicaoPara(StatusAgendamento destino, boolean possuiPagamento)` — avalia uma regra e informa ou lança a violação correspondente.
- **Dependências/imports:** `br.com.ferroenavalha.compartilhado.domain.CodigoErro`; `br.com.ferroenavalha.compartilhado.domain.ConflitoNegocioException`; `br.com.ferroenavalha.compartilhado.domain.ValidacaoException`.
- **Conceitos envolvidos:** enum, encapsulamento, regra de domínio.
- **Pergunta para defesa:** Qual regra ou contrato esta classe representa e qual camada a chama?

## `EspecificacaoDentroDoExpediente`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/agendamento/domain/specification/EspecificacaoDentroDoExpediente.java`](../../backend/src/main/java/br/com/ferroenavalha/agendamento/domain/specification/EspecificacaoDentroDoExpediente.java)
- **Tipo e pacote:** `class` · `br.com.ferroenavalha.agendamento.domain.specification`
- **Classificação:** MANTER — Expressa uma condição de negócio nomeada usada na decisão de disponibilidade.
- **Métodos:**
  - `validar(Agendamento candidato, List<Agendamento> existentes)` — avalia uma regra e informa ou lança a violação correspondente.
- **Dependências/imports:** `br.com.ferroenavalha.agendamento.domain.Agendamento`; `br.com.ferroenavalha.agendamento.domain.StatusAgendamento`; `br.com.ferroenavalha.compartilhado.domain.CodigoErro`; `br.com.ferroenavalha.compartilhado.domain.ConflitoNegocioException`; `br.com.ferroenavalha.compartilhado.domain.RegraExpediente`; `java.time.format.DateTimeFormatter`; `java.util.List`.
- **Conceitos envolvidos:** class, encapsulamento, regra de domínio.
- **Pergunta para defesa:** Qual regra ou contrato esta classe representa e qual camada a chama?

## `EspecificacaoDisponibilidade`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/agendamento/domain/specification/EspecificacaoDisponibilidade.java`](../../backend/src/main/java/br/com/ferroenavalha/agendamento/domain/specification/EspecificacaoDisponibilidade.java)
- **Tipo e pacote:** `interface` · `br.com.ferroenavalha.agendamento.domain.specification`
- **Classificação:** MANTER — Expressa uma condição de negócio nomeada usada na decisão de disponibilidade.
- **Métodos:** contrato declarativo; ver assinaturas no arquivo.
- **Dependências/imports:** `br.com.ferroenavalha.agendamento.domain.Agendamento`; `java.util.List`.
- **Conceitos envolvidos:** interface, encapsulamento, regra de domínio.
- **Pergunta para defesa:** Qual regra ou contrato esta classe representa e qual camada a chama?

## `EspecificacaoSemSobreposicao`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/agendamento/domain/specification/EspecificacaoSemSobreposicao.java`](../../backend/src/main/java/br/com/ferroenavalha/agendamento/domain/specification/EspecificacaoSemSobreposicao.java)
- **Tipo e pacote:** `class` · `br.com.ferroenavalha.agendamento.domain.specification`
- **Classificação:** MANTER — Expressa uma condição de negócio nomeada usada na decisão de disponibilidade.
- **Métodos:**
  - `validar(Agendamento candidato, List<Agendamento> existentes)` — avalia uma regra e informa ou lança a violação correspondente.
  - `deveIgnorar(Agendamento candidato, Agendamento outro)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `mesmoRecursoAgenda(Agendamento candidato, Agendamento outro)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
- **Dependências/imports:** `br.com.ferroenavalha.agendamento.domain.Agendamento`; `br.com.ferroenavalha.agendamento.domain.StatusAgendamento`; `br.com.ferroenavalha.compartilhado.domain.CodigoErro`; `br.com.ferroenavalha.compartilhado.domain.ConflitoNegocioException`; `java.time.format.DateTimeFormatter`; `java.util.List`; `java.util.Objects`.
- **Conceitos envolvidos:** class, encapsulamento, regra de domínio.
- **Pergunta para defesa:** Qual regra ou contrato esta classe representa e qual camada a chama?

## `PoliticaCalculoAgendamento`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/agendamento/domain/strategy/PoliticaCalculoAgendamento.java`](../../backend/src/main/java/br/com/ferroenavalha/agendamento/domain/strategy/PoliticaCalculoAgendamento.java)
- **Tipo e pacote:** `interface` · `br.com.ferroenavalha.agendamento.domain.strategy`
- **Classificação:** MANTER — Define a política de cálculo ou sua implementação concreta para agendamentos.
- **Métodos:** contrato declarativo; ver assinaturas no arquivo.
- **Dependências/imports:** `br.com.ferroenavalha.compartilhado.domain.Dinheiro`; `br.com.ferroenavalha.compartilhado.domain.Duracao`; `br.com.ferroenavalha.profissional.domain.CategoriaProfissional`; `br.com.ferroenavalha.servico.domain.Adicional`; `br.com.ferroenavalha.servico.domain.Servico`; `java.util.List`.
- **Conceitos envolvidos:** interface, encapsulamento, regra de domínio.
- **Pergunta para defesa:** Quais entradas determinam o cálculo e como a política é injetada?

## `PoliticaCalculoPadraoBarbearia`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/agendamento/domain/strategy/PoliticaCalculoPadraoBarbearia.java`](../../backend/src/main/java/br/com/ferroenavalha/agendamento/domain/strategy/PoliticaCalculoPadraoBarbearia.java)
- **Tipo e pacote:** `class` · `br.com.ferroenavalha.agendamento.domain.strategy`
- **Classificação:** MANTER — Define a política de cálculo ou sua implementação concreta para agendamentos.
- **Métodos:**
  - `calcularValor(Servico servico, CategoriaProfissional categoria, List<Adicional> adicionais, int quantidade)` — calcula o resultado de domínio a partir das entradas.
  - `calcularDuracao(Servico servico, List<Adicional> adicionais, int quantidade)` — calcula o resultado de domínio a partir das entradas.
  - `deduplicar(List<Adicional> adicionais)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `validarQuantidade(int quantidade)` — avalia uma regra e informa ou lança a violação correspondente.
- **Dependências/imports:** `br.com.ferroenavalha.compartilhado.domain.Dinheiro`; `br.com.ferroenavalha.compartilhado.domain.Duracao`; `br.com.ferroenavalha.compartilhado.domain.RegraExpediente`; `br.com.ferroenavalha.compartilhado.domain.ValidacaoException`; `br.com.ferroenavalha.profissional.domain.CategoriaProfissional`; `br.com.ferroenavalha.servico.domain.Adicional`; `br.com.ferroenavalha.servico.domain.Servico`; `java.util.LinkedHashMap`; `java.util.List`; `java.util.Map`; `java.util.Objects`.
- **Conceitos envolvidos:** class, encapsulamento, regra de domínio.
- **Pergunta para defesa:** Quais entradas determinam o cálculo e como a política é injetada?

## `AgendamentoRepositoryMemoria`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/agendamento/infrastructure/AgendamentoRepositoryMemoria.java`](../../backend/src/main/java/br/com/ferroenavalha/agendamento/infrastructure/AgendamentoRepositoryMemoria.java)
- **Tipo e pacote:** `class` · `br.com.ferroenavalha.agendamento.infrastructure`
- **Classificação:** MANTER — Implementa persistência em memória, cópia segura ou sincronização da aplicação.
- **Métodos:**
  - `listarTodos()` — consulta e devolve registros ou dados calculados.
  - `listarPorData(LocalDate data)` — consulta e devolve registros ou dados calculados.
  - `buscarPorId(String id)` — consulta e devolve registros ou dados calculados.
  - `inserir(Agendamento agendamento)` — cria/guarda o registro após aplicar as regras da operação.
  - `atualizar(Agendamento agendamento)` — aplica a mudança depois de validar o estado atual.
  - `excluirPorId(String id)` — remove o registro respeitando vínculos e invariantes.
  - `existeVinculoComCliente(String clienteId)` — responde à condição indicada pelo nome.
  - `existeVinculoComProfissional(String profissionalId)` — responde à condição indicada pelo nome.
  - `existeAgendadoParaProfissional(String profissionalId)` — responde à condição indicada pelo nome.
  - `limpar()` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
- **Dependências/imports:** `br.com.ferroenavalha.agendamento.domain.Agendamento`; `br.com.ferroenavalha.agendamento.domain.StatusAgendamento`; `br.com.ferroenavalha.agendamento.repository.AgendamentoRepository`; `br.com.ferroenavalha.compartilhado.domain.CodigoErro`; `br.com.ferroenavalha.compartilhado.domain.ConflitoNegocioException`; `br.com.ferroenavalha.compartilhado.domain.RecursoNaoEncontradoException`; `java.time.LocalDate`; `java.util.LinkedHashMap`; `java.util.List`; `java.util.Map`; `java.util.Objects`; `java.util.Optional`; `java.util.concurrent.locks.ReadWriteLock`; `java.util.concurrent.locks.ReentrantReadWriteLock`; `org.springframework.stereotype.Repository`.
- **Conceitos envolvidos:** class, infraestrutura, coleções/concorrência quando indicado nos imports, anotações/HTTP Spring conforme imports acima.
- **Pergunta para defesa:** Que operações compõem este contrato e por que a implementação fica em infrastructure?

## `AgendamentoRepository`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/agendamento/repository/AgendamentoRepository.java`](../../backend/src/main/java/br/com/ferroenavalha/agendamento/repository/AgendamentoRepository.java)
- **Tipo e pacote:** `interface` · `br.com.ferroenavalha.agendamento.repository`
- **Classificação:** MANTER — Define o contrato de consulta e persistência usado pelos casos de uso.
- **Métodos:** contrato declarativo; ver assinaturas no arquivo.
- **Dependências/imports:** `br.com.ferroenavalha.agendamento.domain.Agendamento`; `java.time.LocalDate`; `java.util.List`; `java.util.Optional`.
- **Conceitos envolvidos:** interface, infraestrutura, coleções/concorrência quando indicado nos imports.
- **Pergunta para defesa:** Que operações compõem este contrato e por que a implementação fica em infrastructure?

## `ClienteService`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/cliente/application/ClienteService.java`](../../backend/src/main/java/br/com/ferroenavalha/cliente/application/ClienteService.java)
- **Tipo e pacote:** `class` · `br.com.ferroenavalha.cliente.application`
- **Classificação:** MANTER — Coordena um caso de uso ou faz a ponte de um contrato entre módulos.
- **Métodos:**
  - `construtor(ClienteRepository clienteRepository, VerificadorVinculosCliente verificadorVinculos, SincronizadorOperacoes sincronizador)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `listar(String busca)` — consulta e devolve registros ou dados calculados.
  - `criar(String nome, String telefone, String email, String observacoes)` — cria/guarda o registro após aplicar as regras da operação.
  - `atualizar(String id, String nome, String telefone, String email, String observacoes)` — aplica a mudança depois de validar o estado atual.
  - `excluir(String id)` — remove o registro respeitando vínculos e invariantes.
- **Dependências/imports:** `br.com.ferroenavalha.cliente.domain.Cliente`; `br.com.ferroenavalha.cliente.repository.ClienteRepository`; `br.com.ferroenavalha.compartilhado.application.SincronizadorOperacoes`; `br.com.ferroenavalha.compartilhado.domain.CodigoErro`; `br.com.ferroenavalha.compartilhado.domain.ConflitoNegocioException`; `br.com.ferroenavalha.compartilhado.domain.RecursoNaoEncontradoException`; `br.com.ferroenavalha.compartilhado.domain.TextoNormalizado`; `java.util.List`; `java.util.Objects`; `org.springframework.stereotype.Service`.
- **Conceitos envolvidos:** class, caso de uso, injeção de dependências, anotações/HTTP Spring conforme imports acima.
- **Pergunta para defesa:** Qual caso de uso este service coordena e quais contratos ele recebe?

## `VerificadorVinculosCliente`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/cliente/application/VerificadorVinculosCliente.java`](../../backend/src/main/java/br/com/ferroenavalha/cliente/application/VerificadorVinculosCliente.java)
- **Tipo e pacote:** `interface` · `br.com.ferroenavalha.cliente.application`
- **Classificação:** MANTER — Coordena um caso de uso ou faz a ponte de um contrato entre módulos.
- **Métodos:** contrato declarativo; ver assinaturas no arquivo.
- **Dependências/imports:** nenhum import explícito..
- **Conceitos envolvidos:** interface, caso de uso, injeção de dependências.
- **Pergunta para defesa:** Qual regra ou contrato esta classe representa e qual camada a chama?

## `ClienteController`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/cliente/controller/ClienteController.java`](../../backend/src/main/java/br/com/ferroenavalha/cliente/controller/ClienteController.java)
- **Tipo e pacote:** `class` · `br.com.ferroenavalha.cliente.controller`
- **Classificação:** MANTER — Recebe HTTP, converte requests em chamadas de aplicação e devolve responses/status.
- **Métodos:**
  - `construtor(ClienteService clienteService)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `listar(@RequestParam(required = false) String busca)` — consulta e devolve registros ou dados calculados.
  - `criar(@Valid @RequestBody ClienteRequest requisicao)` — cria/guarda o registro após aplicar as regras da operação.
  - `atualizar(@PathVariable String id, @Valid @RequestBody ClienteRequest requisicao)` — aplica a mudança depois de validar o estado atual.
  - `excluir(@PathVariable String id)` — remove o registro respeitando vínculos e invariantes.
- **Dependências/imports:** `br.com.ferroenavalha.cliente.application.ClienteService`; `jakarta.validation.Valid`; `java.util.List`; `org.springframework.http.HttpStatus`; `org.springframework.http.ResponseEntity`; `org.springframework.web.bind.annotation.DeleteMapping`; `org.springframework.web.bind.annotation.GetMapping`; `org.springframework.web.bind.annotation.PathVariable`; `org.springframework.web.bind.annotation.PostMapping`; `org.springframework.web.bind.annotation.PutMapping`; `org.springframework.web.bind.annotation.RequestBody`; `org.springframework.web.bind.annotation.RequestMapping`; `org.springframework.web.bind.annotation.RequestParam`; `org.springframework.web.bind.annotation.RestController`.
- **Conceitos envolvidos:** class, Spring MVC, DTO, HTTP, anotações/HTTP Spring conforme imports acima.
- **Pergunta para defesa:** Qual rota ou verbo chega aqui e como este método mantém a regra fora do Controller?

## `ClienteRequest`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/cliente/controller/ClienteRequest.java`](../../backend/src/main/java/br/com/ferroenavalha/cliente/controller/ClienteRequest.java)
- **Tipo e pacote:** `record` · `br.com.ferroenavalha.cliente.controller`
- **Classificação:** MANTER — Recebe HTTP, converte requests em chamadas de aplicação e devolve responses/status.
- **Componentes do record:** `@NotBlank @Size(max = 100) String nome`; `@Size(max = 24) String telefone`; `@Size(max = 120) String email`; `@Size(max = 200) String observacoes`.
- **Métodos:**
  - `ClienteRequest(@NotBlank @Size(max = 100) String nome, @Size(max = 24) String telefone, @Size(max = 120) String email, @Size(max = 200) String observacoes)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
- **Dependências/imports:** `jakarta.validation.constraints.NotBlank`; `jakarta.validation.constraints.Size`.
- **Conceitos envolvidos:** record, Spring MVC, DTO, HTTP, imutabilidade superficial, tipos de dados.
- **Pergunta para defesa:** O tipo é request, response, comando ou filtro? Por que seus campos diferem dos tipos próximos?

## `ClienteResponse`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/cliente/controller/ClienteResponse.java`](../../backend/src/main/java/br/com/ferroenavalha/cliente/controller/ClienteResponse.java)
- **Tipo e pacote:** `record` · `br.com.ferroenavalha.cliente.controller`
- **Classificação:** MANTER — Recebe HTTP, converte requests em chamadas de aplicação e devolve responses/status.
- **Componentes do record:** `String id`; `String nome`; `String telefone`; `String email`; `String observacoes`; `long criadoEm`.
- **Métodos:**
  - `ClienteResponse(String id, String nome, String telefone, String email, String observacoes, long criadoEm)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `de(Cliente cliente)` — mapeia os campos para o tipo da próxima camada.
- **Dependências/imports:** `br.com.ferroenavalha.cliente.domain.Cliente`.
- **Conceitos envolvidos:** record, Spring MVC, DTO, HTTP, imutabilidade superficial, tipos de dados.
- **Pergunta para defesa:** O tipo é request, response, comando ou filtro? Por que seus campos diferem dos tipos próximos?

## `Cliente`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/cliente/domain/Cliente.java`](../../backend/src/main/java/br/com/ferroenavalha/cliente/domain/Cliente.java)
- **Tipo e pacote:** `class` · `br.com.ferroenavalha.cliente.domain`
- **Classificação:** MANTER — Modela estado, vocabulário ou regra de negócio independente do transporte HTTP.
- **Métodos:**
  - `criar(String nome, String telefone, String email, String observacoes)` — cria/guarda o registro após aplicar as regras da operação.
  - `reconstituir(String id, String nome, String telefone, String email, String observacoes, long criadoEm)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `atualizarDados(String novoNome, String novoTelefone, String novoEmail, String novasObservacoes)` — aplica a mudança depois de validar o estado atual.
  - `copiar()` — devolve uma cópia/visão sem expor diretamente o estado interno.
  - `correspondeABusca(String termoNormalizado)` — responde à condição indicada pelo nome.
  - `id()` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `nome()` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `telefone()` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `email()` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `observacoes()` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `criadoEm()` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `validarId(String id)` — avalia uma regra e informa ou lança a violação correspondente.
  - `validarNome(String nome)` — avalia uma regra e informa ou lança a violação correspondente.
  - `validarObservacoes(String observacoes)` — avalia uma regra e informa ou lança a violação correspondente.
- **Dependências/imports:** `br.com.ferroenavalha.compartilhado.domain.Email`; `br.com.ferroenavalha.compartilhado.domain.RegraExpediente`; `br.com.ferroenavalha.compartilhado.domain.Telefone`; `br.com.ferroenavalha.compartilhado.domain.TextoNormalizado`; `br.com.ferroenavalha.compartilhado.domain.ValidacaoException`; `java.util.Objects`; `java.util.UUID`.
- **Conceitos envolvidos:** class, encapsulamento, regra de domínio.
- **Pergunta para defesa:** Qual regra ou contrato esta classe representa e qual camada a chama?

## `ClienteRepositoryMemoria`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/cliente/infrastructure/ClienteRepositoryMemoria.java`](../../backend/src/main/java/br/com/ferroenavalha/cliente/infrastructure/ClienteRepositoryMemoria.java)
- **Tipo e pacote:** `class` · `br.com.ferroenavalha.cliente.infrastructure`
- **Classificação:** MANTER — Implementa persistência em memória, cópia segura ou sincronização da aplicação.
- **Métodos:**
  - `listarTodos()` — consulta e devolve registros ou dados calculados.
  - `buscarPorId(String id)` — consulta e devolve registros ou dados calculados.
  - `inserir(Cliente cliente)` — cria/guarda o registro após aplicar as regras da operação.
  - `atualizar(Cliente cliente)` — aplica a mudança depois de validar o estado atual.
  - `excluirPorId(String id)` — remove o registro respeitando vínculos e invariantes.
  - `limpar()` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
- **Dependências/imports:** `br.com.ferroenavalha.cliente.domain.Cliente`; `br.com.ferroenavalha.cliente.repository.ClienteRepository`; `br.com.ferroenavalha.compartilhado.domain.CodigoErro`; `br.com.ferroenavalha.compartilhado.domain.ConflitoNegocioException`; `br.com.ferroenavalha.compartilhado.domain.RecursoNaoEncontradoException`; `java.util.LinkedHashMap`; `java.util.List`; `java.util.Map`; `java.util.Optional`; `java.util.concurrent.locks.ReadWriteLock`; `java.util.concurrent.locks.ReentrantReadWriteLock`; `org.springframework.stereotype.Repository`.
- **Conceitos envolvidos:** class, infraestrutura, coleções/concorrência quando indicado nos imports, anotações/HTTP Spring conforme imports acima.
- **Pergunta para defesa:** Que operações compõem este contrato e por que a implementação fica em infrastructure?

## `ClienteRepository`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/cliente/repository/ClienteRepository.java`](../../backend/src/main/java/br/com/ferroenavalha/cliente/repository/ClienteRepository.java)
- **Tipo e pacote:** `interface` · `br.com.ferroenavalha.cliente.repository`
- **Classificação:** MANTER — Define o contrato de consulta e persistência usado pelos casos de uso.
- **Métodos:** contrato declarativo; ver assinaturas no arquivo.
- **Dependências/imports:** `br.com.ferroenavalha.cliente.domain.Cliente`; `java.util.List`; `java.util.Optional`.
- **Conceitos envolvidos:** interface, infraestrutura, coleções/concorrência quando indicado nos imports.
- **Pergunta para defesa:** Que operações compõem este contrato e por que a implementação fica em infrastructure?

## `SincronizadorOperacoes`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/compartilhado/application/SincronizadorOperacoes.java`](../../backend/src/main/java/br/com/ferroenavalha/compartilhado/application/SincronizadorOperacoes.java)
- **Tipo e pacote:** `interface` · `br.com.ferroenavalha.compartilhado.application`
- **Classificação:** MANTER — Coordena um caso de uso ou faz a ponte de um contrato entre módulos.
- **Métodos:** contrato declarativo; ver assinaturas no arquivo.
- **Dependências/imports:** `java.util.function.Supplier`.
- **Conceitos envolvidos:** interface, caso de uso, injeção de dependências.
- **Pergunta para defesa:** Qual regra ou contrato esta classe representa e qual camada a chama?

## `TratadorGlobalExcecoes`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/compartilhado/controller/TratadorGlobalExcecoes.java`](../../backend/src/main/java/br/com/ferroenavalha/compartilhado/controller/TratadorGlobalExcecoes.java)
- **Tipo e pacote:** `class` · `br.com.ferroenavalha.compartilhado.controller`
- **Classificação:** MANTER — Recebe HTTP, converte requests em chamadas de aplicação e devolve responses/status.
- **Métodos:**
  - `tratarExcecaoDominio(ExcecaoDominio ex)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `tratarValidacaoBean(MethodArgumentNotValidException ex)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `tratarJsonInvalido(HttpMessageNotReadableException ex)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `tratarParametroInvalido(MethodArgumentTypeMismatchException ex)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `tratarParametroAusente(MissingServletRequestParameterException ex)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `tratarRecursoInexistente(NoResourceFoundException ex)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `tratarErroInesperado(Exception ex)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `extrairNomeCampo(JsonMappingException ex)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
- **Dependências/imports:** `br.com.ferroenavalha.compartilhado.domain.CodigoErro`; `br.com.ferroenavalha.compartilhado.domain.ExcecaoDominio`; `br.com.ferroenavalha.compartilhado.dto.ErroDetalheResponse`; `br.com.ferroenavalha.compartilhado.dto.ErroResponse`; `com.fasterxml.jackson.databind.JsonMappingException`; `com.fasterxml.jackson.databind.exc.InvalidFormatException`; `com.fasterxml.jackson.databind.exc.UnrecognizedPropertyException`; `java.util.List`; `org.slf4j.Logger`; `org.slf4j.LoggerFactory`; `org.springframework.http.HttpStatus`; `org.springframework.http.ResponseEntity`; `org.springframework.http.converter.HttpMessageNotReadableException`; `org.springframework.web.bind.MethodArgumentNotValidException`; `org.springframework.web.bind.MissingServletRequestParameterException`; `org.springframework.web.bind.annotation.ExceptionHandler`; `org.springframework.web.bind.annotation.RestControllerAdvice`; `org.springframework.web.method.annotation.MethodArgumentTypeMismatchException`; `org.springframework.web.servlet.resource.NoResourceFoundException`.
- **Conceitos envolvidos:** class, Spring MVC, DTO, HTTP, anotações/HTTP Spring conforme imports acima.
- **Pergunta para defesa:** Qual regra ou contrato esta classe representa e qual camada a chama?

## `CodigoErro`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/compartilhado/domain/CodigoErro.java`](../../backend/src/main/java/br/com/ferroenavalha/compartilhado/domain/CodigoErro.java)
- **Tipo e pacote:** `enum` · `br.com.ferroenavalha.compartilhado.domain`
- **Classificação:** MANTER — Modela estado, vocabulário ou regra de negócio independente do transporte HTTP.
- **Membros:** constantes que limitam os valores aceitos pelo domínio/contrato.
- **Dependências/imports:** nenhum import explícito..
- **Conceitos envolvidos:** enum, encapsulamento, regra de domínio.
- **Pergunta para defesa:** Qual regra ou contrato esta classe representa e qual camada a chama?

## `ConflitoNegocioException`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/compartilhado/domain/ConflitoNegocioException.java`](../../backend/src/main/java/br/com/ferroenavalha/compartilhado/domain/ConflitoNegocioException.java)
- **Tipo e pacote:** `class` · `br.com.ferroenavalha.compartilhado.domain`
- **Classificação:** MANTER — Modela estado, vocabulário ou regra de negócio independente do transporte HTTP.
- **Métodos:**
  - `construtor(CodigoErro codigo, String campo, String mensagem)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `construtor(CodigoErro codigo, String mensagem)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
- **Dependências/imports:** `java.util.List`.
- **Conceitos envolvidos:** class, encapsulamento, regra de domínio.
- **Pergunta para defesa:** Qual regra ou contrato esta classe representa e qual camada a chama?

## `DetalheErro`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/compartilhado/domain/DetalheErro.java`](../../backend/src/main/java/br/com/ferroenavalha/compartilhado/domain/DetalheErro.java)
- **Tipo e pacote:** `record` · `br.com.ferroenavalha.compartilhado.domain`
- **Classificação:** MANTER — Modela estado, vocabulário ou regra de negócio independente do transporte HTTP.
- **Componentes do record:** `String campo`; `String mensagem`.
- **Métodos:**
  - `DetalheErro(String campo, String mensagem)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
- **Dependências/imports:** `java.io.Serializable`; `java.util.Objects`.
- **Conceitos envolvidos:** record, encapsulamento, regra de domínio, imutabilidade superficial, tipos de dados.
- **Pergunta para defesa:** O tipo é request, response, comando ou filtro? Por que seus campos diferem dos tipos próximos?

## `Dinheiro`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/compartilhado/domain/Dinheiro.java`](../../backend/src/main/java/br/com/ferroenavalha/compartilhado/domain/Dinheiro.java)
- **Tipo e pacote:** `record` · `br.com.ferroenavalha.compartilhado.domain`
- **Classificação:** MANTER — Modela estado, vocabulário ou regra de negócio independente do transporte HTTP.
- **Componentes do record:** `long centavos`.
- **Métodos:**
  - `Dinheiro(long centavos)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `deCentavos(long centavos)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `somar(Dinheiro outro)` — calcula o resultado de domínio a partir das entradas.
  - `multiplicar(int fator)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `dividirArredondado(int divisor)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `paraCentavosInteiro()` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
- **Dependências/imports:** `java.math.BigDecimal`; `java.math.RoundingMode`; `java.util.Objects`.
- **Conceitos envolvidos:** record, encapsulamento, regra de domínio, imutabilidade superficial, tipos de dados.
- **Pergunta para defesa:** O tipo é request, response, comando ou filtro? Por que seus campos diferem dos tipos próximos?

## `Duracao`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/compartilhado/domain/Duracao.java`](../../backend/src/main/java/br/com/ferroenavalha/compartilhado/domain/Duracao.java)
- **Tipo e pacote:** `record` · `br.com.ferroenavalha.compartilhado.domain`
- **Classificação:** MANTER — Modela estado, vocabulário ou regra de negócio independente do transporte HTTP.
- **Componentes do record:** `int minutos`.
- **Métodos:**
  - `Duracao(int minutos)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `deMinutos(int minutos)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `validarFaixa(int minutos, int minimo, int maximo, String campo, String mensagem)` — avalia uma regra e informa ou lança a violação correspondente.
  - `somar(Duracao outra)` — calcula o resultado de domínio a partir das entradas.
  - `multiplicar(int fator)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
- **Dependências/imports:** `java.util.Objects`.
- **Conceitos envolvidos:** record, encapsulamento, regra de domínio, imutabilidade superficial, tipos de dados.
- **Pergunta para defesa:** O tipo é request, response, comando ou filtro? Por que seus campos diferem dos tipos próximos?

## `Email`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/compartilhado/domain/Email.java`](../../backend/src/main/java/br/com/ferroenavalha/compartilhado/domain/Email.java)
- **Tipo e pacote:** `record` · `br.com.ferroenavalha.compartilhado.domain`
- **Classificação:** MANTER — Modela estado, vocabulário ou regra de negócio independente do transporte HTTP.
- **Componentes do record:** `String valor`.
- **Métodos:**
  - `Email(String valor)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `de(String valor)` — mapeia os campos para o tipo da próxima camada.
- **Dependências/imports:** `java.util.regex.Pattern`.
- **Conceitos envolvidos:** record, encapsulamento, regra de domínio, imutabilidade superficial, tipos de dados.
- **Pergunta para defesa:** O tipo é request, response, comando ou filtro? Por que seus campos diferem dos tipos próximos?

## `ExcecaoDominio`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/compartilhado/domain/ExcecaoDominio.java`](../../backend/src/main/java/br/com/ferroenavalha/compartilhado/domain/ExcecaoDominio.java)
- **Tipo e pacote:** `class` · `br.com.ferroenavalha.compartilhado.domain`
- **Classificação:** MANTER — Modela estado, vocabulário ou regra de negócio independente do transporte HTTP.
- **Métodos:**
  - `codigo()` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `statusHttp()` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `detalhes()` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
- **Dependências/imports:** `java.util.List`; `java.util.Objects`.
- **Conceitos envolvidos:** class, encapsulamento, regra de domínio.
- **Pergunta para defesa:** Qual regra ou contrato esta classe representa e qual camada a chama?

## `IntervaloHorario`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/compartilhado/domain/IntervaloHorario.java`](../../backend/src/main/java/br/com/ferroenavalha/compartilhado/domain/IntervaloHorario.java)
- **Tipo e pacote:** `record` · `br.com.ferroenavalha.compartilhado.domain`
- **Classificação:** MANTER — Modela estado, vocabulário ou regra de negócio independente do transporte HTTP.
- **Componentes do record:** `LocalDateTime inicio`; `LocalDateTime fim`.
- **Métodos:**
  - `IntervaloHorario(LocalDateTime inicio, LocalDateTime fim)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `de(LocalDate data, LocalTime horarioInicio, Duracao duracao)` — mapeia os campos para o tipo da próxima camada.
  - `data()` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `horarioInicio()` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `horarioFim()` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `sobrepoe(IntervaloHorario outro)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `estaDentroDoExpediente(LocalTime abertura, LocalTime fechamento)` — responde à condição indicada pelo nome.
- **Dependências/imports:** `java.time.LocalDate`; `java.time.LocalDateTime`; `java.time.LocalTime`; `java.util.Objects`.
- **Conceitos envolvidos:** record, encapsulamento, regra de domínio, imutabilidade superficial, tipos de dados.
- **Pergunta para defesa:** O tipo é request, response, comando ou filtro? Por que seus campos diferem dos tipos próximos?

## `RecursoNaoEncontradoException`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/compartilhado/domain/RecursoNaoEncontradoException.java`](../../backend/src/main/java/br/com/ferroenavalha/compartilhado/domain/RecursoNaoEncontradoException.java)
- **Tipo e pacote:** `class` · `br.com.ferroenavalha.compartilhado.domain`
- **Classificação:** MANTER — Modela estado, vocabulário ou regra de negócio independente do transporte HTTP.
- **Métodos:**
  - `construtor(String campo, String mensagem)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `construtor(String mensagem)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
- **Dependências/imports:** `java.util.List`.
- **Conceitos envolvidos:** class, encapsulamento, regra de domínio.
- **Pergunta para defesa:** Qual regra ou contrato esta classe representa e qual camada a chama?

## `RegraExpediente`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/compartilhado/domain/RegraExpediente.java`](../../backend/src/main/java/br/com/ferroenavalha/compartilhado/domain/RegraExpediente.java)
- **Tipo e pacote:** `class` · `br.com.ferroenavalha.compartilhado.domain`
- **Classificação:** MANTER — Modela estado, vocabulário ou regra de negócio independente do transporte HTTP.
- **Métodos:** contrato declarativo; ver assinaturas no arquivo.
- **Dependências/imports:** `java.time.LocalTime`.
- **Conceitos envolvidos:** class, encapsulamento, regra de domínio.
- **Pergunta para defesa:** Qual regra ou contrato esta classe representa e qual camada a chama?

## `Telefone`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/compartilhado/domain/Telefone.java`](../../backend/src/main/java/br/com/ferroenavalha/compartilhado/domain/Telefone.java)
- **Tipo e pacote:** `record` · `br.com.ferroenavalha.compartilhado.domain`
- **Classificação:** MANTER — Modela estado, vocabulário ou regra de negócio independente do transporte HTTP.
- **Componentes do record:** `String valor`.
- **Métodos:**
  - `Telefone(String valor)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `de(String valor)` — mapeia os campos para o tipo da próxima camada.
- **Dependências/imports:** nenhum import explícito..
- **Conceitos envolvidos:** record, encapsulamento, regra de domínio, imutabilidade superficial, tipos de dados.
- **Pergunta para defesa:** O tipo é request, response, comando ou filtro? Por que seus campos diferem dos tipos próximos?

## `TextoNormalizado`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/compartilhado/domain/TextoNormalizado.java`](../../backend/src/main/java/br/com/ferroenavalha/compartilhado/domain/TextoNormalizado.java)
- **Tipo e pacote:** `class` · `br.com.ferroenavalha.compartilhado.domain`
- **Classificação:** MANTER — Modela estado, vocabulário ou regra de negócio independente do transporte HTTP.
- **Métodos:**
  - `normalizarParaBusca(String texto)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `limparOpcional(String texto)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
- **Dependências/imports:** `java.text.Normalizer`; `java.util.Locale`; `java.util.regex.Pattern`.
- **Conceitos envolvidos:** class, encapsulamento, regra de domínio.
- **Pergunta para defesa:** Qual regra ou contrato esta classe representa e qual camada a chama?

## `ValidacaoException`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/compartilhado/domain/ValidacaoException.java`](../../backend/src/main/java/br/com/ferroenavalha/compartilhado/domain/ValidacaoException.java)
- **Tipo e pacote:** `class` · `br.com.ferroenavalha.compartilhado.domain`
- **Classificação:** MANTER — Modela estado, vocabulário ou regra de negócio independente do transporte HTTP.
- **Métodos:**
  - `construtor(String mensagem, List<DetalheErro> detalhes)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `construtor(String campo, String mensagem)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `construtor(String mensagem, Throwable causa)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `construtor(String mensagem)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
- **Dependências/imports:** `java.util.List`.
- **Conceitos envolvidos:** class, encapsulamento, regra de domínio.
- **Pergunta para defesa:** Qual regra ou contrato esta classe representa e qual camada a chama?

## `ErroDetalheResponse`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/compartilhado/dto/ErroDetalheResponse.java`](../../backend/src/main/java/br/com/ferroenavalha/compartilhado/dto/ErroDetalheResponse.java)
- **Tipo e pacote:** `record` · `br.com.ferroenavalha.compartilhado.dto`
- **Classificação:** MANTER — Representa campos do payload padronizado de erro HTTP.
- **Componentes do record:** `String campo`; `String mensagem`.
- **Métodos:**
  - `ErroDetalheResponse(String campo, String mensagem)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `de(DetalheErro detalhe)` — mapeia os campos para o tipo da próxima camada.
- **Dependências/imports:** `br.com.ferroenavalha.compartilhado.domain.DetalheErro`.
- **Conceitos envolvidos:** record, imutabilidade superficial, tipos de dados.
- **Pergunta para defesa:** O tipo é request, response, comando ou filtro? Por que seus campos diferem dos tipos próximos?

## `ErroResponse`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/compartilhado/dto/ErroResponse.java`](../../backend/src/main/java/br/com/ferroenavalha/compartilhado/dto/ErroResponse.java)
- **Tipo e pacote:** `record` · `br.com.ferroenavalha.compartilhado.dto`
- **Classificação:** MANTER — Representa campos do payload padronizado de erro HTTP.
- **Componentes do record:** `String codigo`; `String mensagem`; `List<ErroDetalheResponse> detalhes`.
- **Métodos:**
  - `ErroResponse(String codigo, String mensagem, List<ErroDetalheResponse> detalhes)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
- **Dependências/imports:** `java.util.List`.
- **Conceitos envolvidos:** record, imutabilidade superficial, tipos de dados.
- **Pergunta para defesa:** O tipo é request, response, comando ou filtro? Por que seus campos diferem dos tipos próximos?

## `SincronizadorOperacoesCriticas`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/compartilhado/infrastructure/SincronizadorOperacoesCriticas.java`](../../backend/src/main/java/br/com/ferroenavalha/compartilhado/infrastructure/SincronizadorOperacoesCriticas.java)
- **Tipo e pacote:** `class` · `br.com.ferroenavalha.compartilhado.infrastructure`
- **Classificação:** MANTER — Implementa persistência em memória, cópia segura ou sincronização da aplicação.
- **Métodos:**
  - `executar(Supplier<T> operacao)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `executar(Runnable operacao)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
- **Dependências/imports:** `br.com.ferroenavalha.compartilhado.application.SincronizadorOperacoes`; `java.util.concurrent.locks.ReentrantLock`; `java.util.function.Supplier`; `org.springframework.stereotype.Component`.
- **Conceitos envolvidos:** class, infraestrutura, coleções/concorrência quando indicado nos imports, anotações/HTTP Spring conforme imports acima.
- **Pergunta para defesa:** Qual regra ou contrato esta classe representa e qual camada a chama?

## `ConfiguracaoDominio`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/configuracao/ConfiguracaoDominio.java`](../../backend/src/main/java/br/com/ferroenavalha/configuracao/ConfiguracaoDominio.java)
- **Tipo e pacote:** `class` · `br.com.ferroenavalha.configuracao`
- **Classificação:** MANTER — Compõe dependências e políticas do Spring ou configura integração HTTP.
- **Métodos:**
  - `relogioSistema()` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `politicaCalculoAgendamento()` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `fabricaAgendamento(PoliticaCalculoAgendamento politicaCalculo)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `especificacoesDisponibilidade()` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `calculadoraFinanceira()` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
- **Dependências/imports:** `br.com.ferroenavalha.agendamento.domain.FabricaAgendamento`; `br.com.ferroenavalha.agendamento.domain.specification.EspecificacaoDentroDoExpediente`; `br.com.ferroenavalha.agendamento.domain.specification.EspecificacaoDisponibilidade`; `br.com.ferroenavalha.agendamento.domain.specification.EspecificacaoSemSobreposicao`; `br.com.ferroenavalha.agendamento.domain.strategy.PoliticaCalculoAgendamento`; `br.com.ferroenavalha.agendamento.domain.strategy.PoliticaCalculoPadraoBarbearia`; `br.com.ferroenavalha.financeiro.domain.CalculadoraFinanceira`; `java.time.Clock`; `java.util.List`; `org.springframework.context.annotation.Bean`; `org.springframework.context.annotation.Configuration`.
- **Conceitos envolvidos:** class, anotações/HTTP Spring conforme imports acima.
- **Pergunta para defesa:** Qual regra ou contrato esta classe representa e qual camada a chama?

## `FinanceiroService`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/financeiro/application/FinanceiroService.java`](../../backend/src/main/java/br/com/ferroenavalha/financeiro/application/FinanceiroService.java)
- **Tipo e pacote:** `class` · `br.com.ferroenavalha.financeiro.application`
- **Classificação:** MANTER — Coordena um caso de uso ou faz a ponte de um contrato entre módulos.
- **Métodos:**
  - `construtor(AgendamentoRepository agendamentoRepository, PagamentoRepository pagamentoRepository, CalculadoraFinanceira calculadoraFinanceira)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `obterResumo(LocalDate dataInicio, LocalDate dataFim)` — consulta e devolve registros ou dados calculados.
- **Dependências/imports:** `br.com.ferroenavalha.agendamento.domain.Agendamento`; `br.com.ferroenavalha.agendamento.repository.AgendamentoRepository`; `br.com.ferroenavalha.compartilhado.domain.ValidacaoException`; `br.com.ferroenavalha.financeiro.domain.CalculadoraFinanceira`; `br.com.ferroenavalha.financeiro.domain.ResumoFinanceiro`; `br.com.ferroenavalha.pagamento.domain.Pagamento`; `br.com.ferroenavalha.pagamento.repository.PagamentoRepository`; `java.time.LocalDate`; `java.util.List`; `java.util.Objects`; `org.springframework.stereotype.Service`.
- **Conceitos envolvidos:** class, caso de uso, injeção de dependências, anotações/HTTP Spring conforme imports acima.
- **Pergunta para defesa:** Qual caso de uso este service coordena e quais contratos ele recebe?

## `FinanceiroController`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/financeiro/controller/FinanceiroController.java`](../../backend/src/main/java/br/com/ferroenavalha/financeiro/controller/FinanceiroController.java)
- **Tipo e pacote:** `class` · `br.com.ferroenavalha.financeiro.controller`
- **Classificação:** MANTER — Recebe HTTP, converte requests em chamadas de aplicação e devolve responses/status.
- **Métodos:**
  - `construtor(FinanceiroService financeiroService)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `resumo(@RequestParam(required = false) LocalDate dataInicio, @RequestParam(required = false) LocalDate dataFim)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
- **Dependências/imports:** `br.com.ferroenavalha.financeiro.application.FinanceiroService`; `java.time.LocalDate`; `org.springframework.web.bind.annotation.GetMapping`; `org.springframework.web.bind.annotation.RequestMapping`; `org.springframework.web.bind.annotation.RequestParam`; `org.springframework.web.bind.annotation.RestController`.
- **Conceitos envolvidos:** class, Spring MVC, DTO, HTTP, anotações/HTTP Spring conforme imports acima.
- **Pergunta para defesa:** Qual rota ou verbo chega aqui e como este método mantém a regra fora do Controller?

## `ResumoFinanceiroResponse`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/financeiro/controller/ResumoFinanceiroResponse.java`](../../backend/src/main/java/br/com/ferroenavalha/financeiro/controller/ResumoFinanceiroResponse.java)
- **Tipo e pacote:** `record` · `br.com.ferroenavalha.financeiro.controller`
- **Classificação:** MANTER — Recebe HTTP, converte requests em chamadas de aplicação e devolve responses/status.
- **Componentes do record:** `long previstoCentavos`; `long recebidoCentavos`; `long pendenteCentavos`; `long ticketMedioCentavos`; `int quantidadePagamentos`.
- **Métodos:**
  - `ResumoFinanceiroResponse(long previstoCentavos, long recebidoCentavos, long pendenteCentavos, long ticketMedioCentavos, int quantidadePagamentos)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `de(ResumoFinanceiro resumo)` — mapeia os campos para o tipo da próxima camada.
- **Dependências/imports:** `br.com.ferroenavalha.financeiro.domain.ResumoFinanceiro`.
- **Conceitos envolvidos:** record, Spring MVC, DTO, HTTP, imutabilidade superficial, tipos de dados.
- **Pergunta para defesa:** O tipo é request, response, comando ou filtro? Por que seus campos diferem dos tipos próximos?

## `CalculadoraFinanceira`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/financeiro/domain/CalculadoraFinanceira.java`](../../backend/src/main/java/br/com/ferroenavalha/financeiro/domain/CalculadoraFinanceira.java)
- **Tipo e pacote:** `class` · `br.com.ferroenavalha.financeiro.domain`
- **Classificação:** MANTER — Modela estado, vocabulário ou regra de negócio independente do transporte HTTP.
- **Métodos:**
  - `calcularResumo(List<Agendamento> agendamentosNoPeriodo, List<Pagamento> pagamentos)` — calcula o resultado de domínio a partir das entradas.
- **Dependências/imports:** `br.com.ferroenavalha.agendamento.domain.Agendamento`; `br.com.ferroenavalha.agendamento.domain.StatusAgendamento`; `br.com.ferroenavalha.compartilhado.domain.Dinheiro`; `br.com.ferroenavalha.pagamento.domain.Pagamento`; `java.util.HashMap`; `java.util.List`; `java.util.Map`.
- **Conceitos envolvidos:** class, encapsulamento, regra de domínio.
- **Pergunta para defesa:** Qual regra ou contrato esta classe representa e qual camada a chama?

## `ResumoFinanceiro`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/financeiro/domain/ResumoFinanceiro.java`](../../backend/src/main/java/br/com/ferroenavalha/financeiro/domain/ResumoFinanceiro.java)
- **Tipo e pacote:** `record` · `br.com.ferroenavalha.financeiro.domain`
- **Classificação:** MANTER — Modela estado, vocabulário ou regra de negócio independente do transporte HTTP.
- **Componentes do record:** `Dinheiro previsto`; `Dinheiro recebido`; `Dinheiro pendente`; `Dinheiro ticketMedio`; `int quantidadePagamentos`.
- **Métodos:**
  - `ResumoFinanceiro(Dinheiro previsto, Dinheiro recebido, Dinheiro pendente, Dinheiro ticketMedio, int quantidadePagamentos)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
- **Dependências/imports:** `br.com.ferroenavalha.compartilhado.domain.Dinheiro`; `java.util.Objects`.
- **Conceitos envolvidos:** record, encapsulamento, regra de domínio, imutabilidade superficial, tipos de dados.
- **Pergunta para defesa:** O tipo é request, response, comando ou filtro? Por que seus campos diferem dos tipos próximos?

## `PagamentoService`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/pagamento/application/PagamentoService.java`](../../backend/src/main/java/br/com/ferroenavalha/pagamento/application/PagamentoService.java)
- **Tipo e pacote:** `class` · `br.com.ferroenavalha.pagamento.application`
- **Classificação:** MANTER — Coordena um caso de uso ou faz a ponte de um contrato entre módulos.
- **Métodos:**
  - `construtor(PagamentoRepository pagamentoRepository, AgendamentoRepository agendamentoRepository, SincronizadorOperacoes sincronizador)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `listar(FormaPagamento formaPagamento)` — consulta e devolve registros ou dados calculados.
  - `registrar(String agendamentoId, FormaPagamento formaPagamento)` — cria/guarda o registro após aplicar as regras da operação.
  - `estornar(String pagamentoId)` — remove o registro respeitando vínculos e invariantes.
- **Dependências/imports:** `br.com.ferroenavalha.agendamento.domain.Agendamento`; `br.com.ferroenavalha.agendamento.repository.AgendamentoRepository`; `br.com.ferroenavalha.compartilhado.application.SincronizadorOperacoes`; `br.com.ferroenavalha.compartilhado.domain.CodigoErro`; `br.com.ferroenavalha.compartilhado.domain.ConflitoNegocioException`; `br.com.ferroenavalha.compartilhado.domain.RecursoNaoEncontradoException`; `br.com.ferroenavalha.pagamento.domain.FormaPagamento`; `br.com.ferroenavalha.pagamento.domain.Pagamento`; `br.com.ferroenavalha.pagamento.repository.PagamentoRepository`; `java.util.List`; `java.util.Objects`; `org.springframework.stereotype.Service`.
- **Conceitos envolvidos:** class, caso de uso, injeção de dependências, anotações/HTTP Spring conforme imports acima.
- **Pergunta para defesa:** Qual caso de uso este service coordena e quais contratos ele recebe?

## `VerificadorPagamentoAdapter`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/pagamento/application/VerificadorPagamentoAdapter.java`](../../backend/src/main/java/br/com/ferroenavalha/pagamento/application/VerificadorPagamentoAdapter.java)
- **Tipo e pacote:** `class` · `br.com.ferroenavalha.pagamento.application`
- **Classificação:** MANTER — Coordena um caso de uso ou faz a ponte de um contrato entre módulos.
- **Métodos:**
  - `construtor(PagamentoRepository pagamentoRepository)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `possuiPagamentoAtivo(String agendamentoId)` — responde à condição indicada pelo nome.
- **Dependências/imports:** `br.com.ferroenavalha.agendamento.application.VerificadorPagamentoAgendamento`; `br.com.ferroenavalha.pagamento.repository.PagamentoRepository`; `java.util.Objects`; `org.springframework.stereotype.Component`.
- **Conceitos envolvidos:** class, caso de uso, injeção de dependências, anotações/HTTP Spring conforme imports acima.
- **Pergunta para defesa:** Qual regra ou contrato esta classe representa e qual camada a chama?

## `PagamentoController`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/pagamento/controller/PagamentoController.java`](../../backend/src/main/java/br/com/ferroenavalha/pagamento/controller/PagamentoController.java)
- **Tipo e pacote:** `class` · `br.com.ferroenavalha.pagamento.controller`
- **Classificação:** MANTER — Recebe HTTP, converte requests em chamadas de aplicação e devolve responses/status.
- **Métodos:**
  - `construtor(PagamentoService pagamentoService)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `listar(@RequestParam(required = false) FormaPagamento formaPagamento)` — consulta e devolve registros ou dados calculados.
  - `registrar(@Valid @RequestBody PagamentoRequest requisicao)` — cria/guarda o registro após aplicar as regras da operação.
  - `estornar(@PathVariable String id)` — remove o registro respeitando vínculos e invariantes.
- **Dependências/imports:** `br.com.ferroenavalha.pagamento.application.PagamentoService`; `br.com.ferroenavalha.pagamento.domain.FormaPagamento`; `jakarta.validation.Valid`; `java.util.List`; `org.springframework.http.HttpStatus`; `org.springframework.http.ResponseEntity`; `org.springframework.web.bind.annotation.DeleteMapping`; `org.springframework.web.bind.annotation.GetMapping`; `org.springframework.web.bind.annotation.PathVariable`; `org.springframework.web.bind.annotation.PostMapping`; `org.springframework.web.bind.annotation.RequestBody`; `org.springframework.web.bind.annotation.RequestMapping`; `org.springframework.web.bind.annotation.RequestParam`; `org.springframework.web.bind.annotation.RestController`.
- **Conceitos envolvidos:** class, Spring MVC, DTO, HTTP, anotações/HTTP Spring conforme imports acima.
- **Pergunta para defesa:** Qual rota ou verbo chega aqui e como este método mantém a regra fora do Controller?

## `PagamentoRequest`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/pagamento/controller/PagamentoRequest.java`](../../backend/src/main/java/br/com/ferroenavalha/pagamento/controller/PagamentoRequest.java)
- **Tipo e pacote:** `record` · `br.com.ferroenavalha.pagamento.controller`
- **Classificação:** MANTER — Recebe HTTP, converte requests em chamadas de aplicação e devolve responses/status.
- **Componentes do record:** `@NotBlank String agendamentoId`; `@NotNull FormaPagamento formaPagamento`.
- **Métodos:**
  - `PagamentoRequest(@NotBlank String agendamentoId, @NotNull FormaPagamento formaPagamento)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
- **Dependências/imports:** `br.com.ferroenavalha.pagamento.domain.FormaPagamento`; `jakarta.validation.constraints.NotBlank`; `jakarta.validation.constraints.NotNull`.
- **Conceitos envolvidos:** record, Spring MVC, DTO, HTTP, imutabilidade superficial, tipos de dados.
- **Pergunta para defesa:** O tipo é request, response, comando ou filtro? Por que seus campos diferem dos tipos próximos?

## `PagamentoResponse`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/pagamento/controller/PagamentoResponse.java`](../../backend/src/main/java/br/com/ferroenavalha/pagamento/controller/PagamentoResponse.java)
- **Tipo e pacote:** `record` · `br.com.ferroenavalha.pagamento.controller`
- **Classificação:** MANTER — Recebe HTTP, converte requests em chamadas de aplicação e devolve responses/status.
- **Componentes do record:** `String id`; `String agendamentoId`; `String formaPagamento`; `long valorCentavos`; `Instant registradoEm`.
- **Métodos:**
  - `PagamentoResponse(String id, String agendamentoId, String formaPagamento, long valorCentavos, Instant registradoEm)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `de(Pagamento pagamento)` — mapeia os campos para o tipo da próxima camada.
- **Dependências/imports:** `br.com.ferroenavalha.pagamento.domain.Pagamento`; `java.time.Instant`.
- **Conceitos envolvidos:** record, Spring MVC, DTO, HTTP, imutabilidade superficial, tipos de dados.
- **Pergunta para defesa:** O tipo é request, response, comando ou filtro? Por que seus campos diferem dos tipos próximos?

## `FormaPagamento`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/pagamento/domain/FormaPagamento.java`](../../backend/src/main/java/br/com/ferroenavalha/pagamento/domain/FormaPagamento.java)
- **Tipo e pacote:** `enum` · `br.com.ferroenavalha.pagamento.domain`
- **Classificação:** MANTER — Modela estado, vocabulário ou regra de negócio independente do transporte HTTP.
- **Membros:** constantes que limitam os valores aceitos pelo domínio/contrato.
- **Dependências/imports:** nenhum import explícito..
- **Conceitos envolvidos:** enum, encapsulamento, regra de domínio.
- **Pergunta para defesa:** Qual regra ou contrato esta classe representa e qual camada a chama?

## `Pagamento`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/pagamento/domain/Pagamento.java`](../../backend/src/main/java/br/com/ferroenavalha/pagamento/domain/Pagamento.java)
- **Tipo e pacote:** `class` · `br.com.ferroenavalha.pagamento.domain`
- **Classificação:** MANTER — Modela estado, vocabulário ou regra de negócio independente do transporte HTTP.
- **Métodos:**
  - `registrarPara(Agendamento agendamento, FormaPagamento formaPagamento)` — cria/guarda o registro após aplicar as regras da operação.
  - `copiar()` — devolve uma cópia/visão sem expor diretamente o estado interno.
  - `id()` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `agendamentoId()` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `formaPagamento()` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `valor()` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `registradoEm()` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `validarForma(FormaPagamento forma)` — avalia uma regra e informa ou lança a violação correspondente.
- **Dependências/imports:** `br.com.ferroenavalha.agendamento.domain.Agendamento`; `br.com.ferroenavalha.agendamento.domain.StatusAgendamento`; `br.com.ferroenavalha.compartilhado.domain.CodigoErro`; `br.com.ferroenavalha.compartilhado.domain.ConflitoNegocioException`; `br.com.ferroenavalha.compartilhado.domain.Dinheiro`; `br.com.ferroenavalha.compartilhado.domain.ValidacaoException`; `java.time.Instant`; `java.util.Objects`; `java.util.UUID`.
- **Conceitos envolvidos:** class, encapsulamento, regra de domínio.
- **Pergunta para defesa:** Qual regra ou contrato esta classe representa e qual camada a chama?

## `PagamentoRepositoryMemoria`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/pagamento/infrastructure/PagamentoRepositoryMemoria.java`](../../backend/src/main/java/br/com/ferroenavalha/pagamento/infrastructure/PagamentoRepositoryMemoria.java)
- **Tipo e pacote:** `class` · `br.com.ferroenavalha.pagamento.infrastructure`
- **Classificação:** MANTER — Implementa persistência em memória, cópia segura ou sincronização da aplicação.
- **Métodos:**
  - `listarTodos()` — consulta e devolve registros ou dados calculados.
  - `buscarPorId(String id)` — consulta e devolve registros ou dados calculados.
  - `buscarPorAgendamentoId(String agendamentoId)` — consulta e devolve registros ou dados calculados.
  - `existePorAgendamentoId(String agendamentoId)` — responde à condição indicada pelo nome.
  - `inserir(Pagamento pagamento)` — cria/guarda o registro após aplicar as regras da operação.
  - `excluirPorId(String id)` — remove o registro respeitando vínculos e invariantes.
  - `limpar()` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
- **Dependências/imports:** `br.com.ferroenavalha.compartilhado.domain.CodigoErro`; `br.com.ferroenavalha.compartilhado.domain.ConflitoNegocioException`; `br.com.ferroenavalha.compartilhado.domain.RecursoNaoEncontradoException`; `br.com.ferroenavalha.pagamento.domain.Pagamento`; `br.com.ferroenavalha.pagamento.repository.PagamentoRepository`; `java.util.LinkedHashMap`; `java.util.List`; `java.util.Map`; `java.util.Optional`; `java.util.concurrent.locks.ReadWriteLock`; `java.util.concurrent.locks.ReentrantReadWriteLock`; `org.springframework.stereotype.Repository`.
- **Conceitos envolvidos:** class, infraestrutura, coleções/concorrência quando indicado nos imports, anotações/HTTP Spring conforme imports acima.
- **Pergunta para defesa:** Que operações compõem este contrato e por que a implementação fica em infrastructure?

## `PagamentoRepository`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/pagamento/repository/PagamentoRepository.java`](../../backend/src/main/java/br/com/ferroenavalha/pagamento/repository/PagamentoRepository.java)
- **Tipo e pacote:** `interface` · `br.com.ferroenavalha.pagamento.repository`
- **Classificação:** MANTER — Define o contrato de consulta e persistência usado pelos casos de uso.
- **Métodos:** contrato declarativo; ver assinaturas no arquivo.
- **Dependências/imports:** `br.com.ferroenavalha.pagamento.domain.Pagamento`; `java.util.List`; `java.util.Optional`.
- **Conceitos envolvidos:** interface, infraestrutura, coleções/concorrência quando indicado nos imports.
- **Pergunta para defesa:** Que operações compõem este contrato e por que a implementação fica em infrastructure?

## `ProfissionalService`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/profissional/application/ProfissionalService.java`](../../backend/src/main/java/br/com/ferroenavalha/profissional/application/ProfissionalService.java)
- **Tipo e pacote:** `class` · `br.com.ferroenavalha.profissional.application`
- **Classificação:** MANTER — Coordena um caso de uso ou faz a ponte de um contrato entre módulos.
- **Métodos:**
  - `construtor(ProfissionalRepository profissionalRepository, VerificadorVinculosProfissional verificadorVinculos, SincronizadorOperacoes sincronizador)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `listar(Boolean ativo)` — consulta e devolve registros ou dados calculados.
  - `criar(String nome, String especialidade, CategoriaProfissional categoria, String disponibilidade)` — cria/guarda o registro após aplicar as regras da operação.
  - `atualizar(String id, String nome, String especialidade, CategoriaProfissional categoria, String disponibilidade, boolean ativo)` — aplica a mudança depois de validar o estado atual.
  - `excluir(String id)` — remove o registro respeitando vínculos e invariantes.
- **Dependências/imports:** `br.com.ferroenavalha.compartilhado.application.SincronizadorOperacoes`; `br.com.ferroenavalha.compartilhado.domain.CodigoErro`; `br.com.ferroenavalha.compartilhado.domain.ConflitoNegocioException`; `br.com.ferroenavalha.compartilhado.domain.RecursoNaoEncontradoException`; `br.com.ferroenavalha.profissional.domain.CategoriaProfissional`; `br.com.ferroenavalha.profissional.domain.Profissional`; `br.com.ferroenavalha.profissional.repository.ProfissionalRepository`; `java.util.List`; `java.util.Objects`; `org.springframework.stereotype.Service`.
- **Conceitos envolvidos:** class, caso de uso, injeção de dependências, anotações/HTTP Spring conforme imports acima.
- **Pergunta para defesa:** Qual caso de uso este service coordena e quais contratos ele recebe?

## `VerificadorVinculosProfissional`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/profissional/application/VerificadorVinculosProfissional.java`](../../backend/src/main/java/br/com/ferroenavalha/profissional/application/VerificadorVinculosProfissional.java)
- **Tipo e pacote:** `interface` · `br.com.ferroenavalha.profissional.application`
- **Classificação:** MANTER — Coordena um caso de uso ou faz a ponte de um contrato entre módulos.
- **Métodos:** contrato declarativo; ver assinaturas no arquivo.
- **Dependências/imports:** nenhum import explícito..
- **Conceitos envolvidos:** interface, caso de uso, injeção de dependências.
- **Pergunta para defesa:** Qual regra ou contrato esta classe representa e qual camada a chama?

## `ProfissionalController`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/profissional/controller/ProfissionalController.java`](../../backend/src/main/java/br/com/ferroenavalha/profissional/controller/ProfissionalController.java)
- **Tipo e pacote:** `class` · `br.com.ferroenavalha.profissional.controller`
- **Classificação:** MANTER — Recebe HTTP, converte requests em chamadas de aplicação e devolve responses/status.
- **Métodos:**
  - `construtor(ProfissionalService profissionalService)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `listar(@RequestParam(required = false) Boolean ativo)` — consulta e devolve registros ou dados calculados.
  - `criar(@Valid @RequestBody ProfissionalCreateRequest requisicao)` — cria/guarda o registro após aplicar as regras da operação.
  - `atualizar(@PathVariable String id, @Valid @RequestBody ProfissionalUpdateRequest requisicao)` — aplica a mudança depois de validar o estado atual.
  - `excluir(@PathVariable String id)` — remove o registro respeitando vínculos e invariantes.
- **Dependências/imports:** `br.com.ferroenavalha.profissional.application.ProfissionalService`; `jakarta.validation.Valid`; `java.util.List`; `org.springframework.http.HttpStatus`; `org.springframework.http.ResponseEntity`; `org.springframework.web.bind.annotation.DeleteMapping`; `org.springframework.web.bind.annotation.GetMapping`; `org.springframework.web.bind.annotation.PathVariable`; `org.springframework.web.bind.annotation.PostMapping`; `org.springframework.web.bind.annotation.PutMapping`; `org.springframework.web.bind.annotation.RequestBody`; `org.springframework.web.bind.annotation.RequestMapping`; `org.springframework.web.bind.annotation.RequestParam`; `org.springframework.web.bind.annotation.RestController`.
- **Conceitos envolvidos:** class, Spring MVC, DTO, HTTP, anotações/HTTP Spring conforme imports acima.
- **Pergunta para defesa:** Qual rota ou verbo chega aqui e como este método mantém a regra fora do Controller?

## `ProfissionalCreateRequest`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/profissional/controller/ProfissionalCreateRequest.java`](../../backend/src/main/java/br/com/ferroenavalha/profissional/controller/ProfissionalCreateRequest.java)
- **Tipo e pacote:** `record` · `br.com.ferroenavalha.profissional.controller`
- **Classificação:** MANTER — Recebe HTTP, converte requests em chamadas de aplicação e devolve responses/status.
- **Componentes do record:** `@NotNull @Size(min = 1`; `max = 100) String nome`; `@Size(max = 100) String especialidade`; `@NotNull CategoriaProfissional categoria`; `@Size(max = 100) String disponibilidade`.
- **Métodos:**
  - `ProfissionalCreateRequest(@NotNull @Size(min = 1, max = 100) String nome, @Size(max = 100) String especialidade, @NotNull CategoriaProfissional categoria, @Size(max = 100) String disponibilidade)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
- **Dependências/imports:** `br.com.ferroenavalha.profissional.domain.CategoriaProfissional`; `jakarta.validation.constraints.NotNull`; `jakarta.validation.constraints.Size`.
- **Conceitos envolvidos:** record, Spring MVC, DTO, HTTP, imutabilidade superficial, tipos de dados.
- **Pergunta para defesa:** O tipo é request, response, comando ou filtro? Por que seus campos diferem dos tipos próximos?

## `ProfissionalResponse`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/profissional/controller/ProfissionalResponse.java`](../../backend/src/main/java/br/com/ferroenavalha/profissional/controller/ProfissionalResponse.java)
- **Tipo e pacote:** `record` · `br.com.ferroenavalha.profissional.controller`
- **Classificação:** MANTER — Recebe HTTP, converte requests em chamadas de aplicação e devolve responses/status.
- **Componentes do record:** `String id`; `String nome`; `String especialidade`; `CategoriaProfissional categoria`; `String disponibilidade`; `boolean ativo`.
- **Métodos:**
  - `ProfissionalResponse(String id, String nome, String especialidade, CategoriaProfissional categoria, String disponibilidade, boolean ativo)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `de(Profissional profissional)` — mapeia os campos para o tipo da próxima camada.
- **Dependências/imports:** `br.com.ferroenavalha.profissional.domain.CategoriaProfissional`; `br.com.ferroenavalha.profissional.domain.Profissional`.
- **Conceitos envolvidos:** record, Spring MVC, DTO, HTTP, imutabilidade superficial, tipos de dados.
- **Pergunta para defesa:** O tipo é request, response, comando ou filtro? Por que seus campos diferem dos tipos próximos?

## `ProfissionalUpdateRequest`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/profissional/controller/ProfissionalUpdateRequest.java`](../../backend/src/main/java/br/com/ferroenavalha/profissional/controller/ProfissionalUpdateRequest.java)
- **Tipo e pacote:** `record` · `br.com.ferroenavalha.profissional.controller`
- **Classificação:** MANTER — Recebe HTTP, converte requests em chamadas de aplicação e devolve responses/status.
- **Componentes do record:** `@NotNull @Size(min = 1`; `max = 100) String nome`; `@Size(max = 100) String especialidade`; `@NotNull CategoriaProfissional categoria`; `@Size(max = 100) String disponibilidade`; `@NotNull Boolean ativo`.
- **Métodos:**
  - `ProfissionalUpdateRequest(@NotNull @Size(min = 1, max = 100) String nome, @Size(max = 100) String especialidade, @NotNull CategoriaProfissional categoria, @Size(max = 100) String disponibilidade, @NotNull Boolean ativo)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
- **Dependências/imports:** `br.com.ferroenavalha.profissional.domain.CategoriaProfissional`; `jakarta.validation.constraints.NotNull`; `jakarta.validation.constraints.Size`.
- **Conceitos envolvidos:** record, Spring MVC, DTO, HTTP, imutabilidade superficial, tipos de dados.
- **Pergunta para defesa:** O tipo é request, response, comando ou filtro? Por que seus campos diferem dos tipos próximos?

## `CategoriaProfissional`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/profissional/domain/CategoriaProfissional.java`](../../backend/src/main/java/br/com/ferroenavalha/profissional/domain/CategoriaProfissional.java)
- **Tipo e pacote:** `enum` · `br.com.ferroenavalha.profissional.domain`
- **Classificação:** MANTER — Modela estado, vocabulário ou regra de negócio independente do transporte HTTP.
- **Métodos:**
  - `rotulo()` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `adicional()` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
- **Dependências/imports:** `br.com.ferroenavalha.compartilhado.domain.Dinheiro`.
- **Conceitos envolvidos:** enum, encapsulamento, regra de domínio.
- **Pergunta para defesa:** Qual regra ou contrato esta classe representa e qual camada a chama?

## `Profissional`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/profissional/domain/Profissional.java`](../../backend/src/main/java/br/com/ferroenavalha/profissional/domain/Profissional.java)
- **Tipo e pacote:** `class` · `br.com.ferroenavalha.profissional.domain`
- **Classificação:** MANTER — Modela estado, vocabulário ou regra de negócio independente do transporte HTTP.
- **Métodos:**
  - `criar(String nome, String especialidade, CategoriaProfissional categoria, String disponibilidade)` — cria/guarda o registro após aplicar as regras da operação.
  - `reconstituir(String id, String nome, String especialidade, CategoriaProfissional categoria, String disponibilidade, boolean ativo)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `atualizar(String novoNome, String novaEspecialidade, CategoriaProfissional novaCategoria, String novaDisponibilidade, boolean novoAtivo)` — aplica a mudança depois de validar o estado atual.
  - `mudouCategoria(CategoriaProfissional novaCategoria)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `copiar()` — devolve uma cópia/visão sem expor diretamente o estado interno.
  - `id()` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `nome()` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `especialidade()` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `categoria()` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `disponibilidade()` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `ativo()` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `validarId(String id)` — avalia uma regra e informa ou lança a violação correspondente.
  - `validarNome(String nome)` — avalia uma regra e informa ou lança a violação correspondente.
  - `validarEspecialidade(String especialidade)` — avalia uma regra e informa ou lança a violação correspondente.
  - `validarCategoria(CategoriaProfissional categoria)` — avalia uma regra e informa ou lança a violação correspondente.
  - `validarDisponibilidade(String disponibilidade)` — avalia uma regra e informa ou lança a violação correspondente.
- **Dependências/imports:** `br.com.ferroenavalha.compartilhado.domain.RegraExpediente`; `br.com.ferroenavalha.compartilhado.domain.TextoNormalizado`; `br.com.ferroenavalha.compartilhado.domain.ValidacaoException`; `java.util.UUID`.
- **Conceitos envolvidos:** class, encapsulamento, regra de domínio.
- **Pergunta para defesa:** Qual regra ou contrato esta classe representa e qual camada a chama?

## `ProfissionalRepositoryMemoria`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/profissional/infrastructure/ProfissionalRepositoryMemoria.java`](../../backend/src/main/java/br/com/ferroenavalha/profissional/infrastructure/ProfissionalRepositoryMemoria.java)
- **Tipo e pacote:** `class` · `br.com.ferroenavalha.profissional.infrastructure`
- **Classificação:** MANTER — Implementa persistência em memória, cópia segura ou sincronização da aplicação.
- **Métodos:**
  - `listarTodos()` — consulta e devolve registros ou dados calculados.
  - `buscarPorId(String id)` — consulta e devolve registros ou dados calculados.
  - `inserir(Profissional profissional)` — cria/guarda o registro após aplicar as regras da operação.
  - `atualizar(Profissional profissional)` — aplica a mudança depois de validar o estado atual.
  - `excluirPorId(String id)` — remove o registro respeitando vínculos e invariantes.
  - `limpar()` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
- **Dependências/imports:** `br.com.ferroenavalha.compartilhado.domain.CodigoErro`; `br.com.ferroenavalha.compartilhado.domain.ConflitoNegocioException`; `br.com.ferroenavalha.compartilhado.domain.RecursoNaoEncontradoException`; `br.com.ferroenavalha.profissional.domain.Profissional`; `br.com.ferroenavalha.profissional.repository.ProfissionalRepository`; `java.util.LinkedHashMap`; `java.util.List`; `java.util.Map`; `java.util.Optional`; `java.util.concurrent.locks.ReadWriteLock`; `java.util.concurrent.locks.ReentrantReadWriteLock`; `org.springframework.stereotype.Repository`.
- **Conceitos envolvidos:** class, infraestrutura, coleções/concorrência quando indicado nos imports, anotações/HTTP Spring conforme imports acima.
- **Pergunta para defesa:** Que operações compõem este contrato e por que a implementação fica em infrastructure?

## `ProfissionalRepository`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/profissional/repository/ProfissionalRepository.java`](../../backend/src/main/java/br/com/ferroenavalha/profissional/repository/ProfissionalRepository.java)
- **Tipo e pacote:** `interface` · `br.com.ferroenavalha.profissional.repository`
- **Classificação:** MANTER — Define o contrato de consulta e persistência usado pelos casos de uso.
- **Métodos:** contrato declarativo; ver assinaturas no arquivo.
- **Dependências/imports:** `br.com.ferroenavalha.profissional.domain.Profissional`; `java.util.List`; `java.util.Optional`.
- **Conceitos envolvidos:** interface, infraestrutura, coleções/concorrência quando indicado nos imports.
- **Pergunta para defesa:** Que operações compõem este contrato e por que a implementação fica em infrastructure?

## `AdicionalService`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/servico/application/AdicionalService.java`](../../backend/src/main/java/br/com/ferroenavalha/servico/application/AdicionalService.java)
- **Tipo e pacote:** `class` · `br.com.ferroenavalha.servico.application`
- **Classificação:** MANTER — Coordena um caso de uso ou faz a ponte de um contrato entre módulos.
- **Métodos:**
  - `construtor(AdicionalRepository adicionalRepository, SincronizadorOperacoes sincronizador)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `listar(Boolean ativo)` — consulta e devolve registros ou dados calculados.
  - `criar(String nome, long precoCentavos, int duracaoMinutos)` — cria/guarda o registro após aplicar as regras da operação.
  - `atualizar(String id, String nome, long precoCentavos, int duracaoMinutos, boolean ativo)` — aplica a mudança depois de validar o estado atual.
- **Dependências/imports:** `br.com.ferroenavalha.compartilhado.application.SincronizadorOperacoes`; `br.com.ferroenavalha.compartilhado.domain.RecursoNaoEncontradoException`; `br.com.ferroenavalha.servico.domain.Adicional`; `br.com.ferroenavalha.servico.repository.AdicionalRepository`; `java.util.List`; `java.util.Objects`; `org.springframework.stereotype.Service`.
- **Conceitos envolvidos:** class, caso de uso, injeção de dependências, anotações/HTTP Spring conforme imports acima.
- **Pergunta para defesa:** Qual caso de uso este service coordena e quais contratos ele recebe?

## `ServicoService`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/servico/application/ServicoService.java`](../../backend/src/main/java/br/com/ferroenavalha/servico/application/ServicoService.java)
- **Tipo e pacote:** `class` · `br.com.ferroenavalha.servico.application`
- **Classificação:** MANTER — Coordena um caso de uso ou faz a ponte de um contrato entre módulos.
- **Métodos:**
  - `construtor(ServicoRepository servicoRepository, SincronizadorOperacoes sincronizador)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `listar(Boolean ativo, String busca)` — consulta e devolve registros ou dados calculados.
  - `criar(String nome, CategoriaServico categoria, long precoCentavos, int duracaoMinutos)` — cria/guarda o registro após aplicar as regras da operação.
  - `atualizar(String id, String nome, CategoriaServico categoria, long precoCentavos, int duracaoMinutos, boolean ativo)` — aplica a mudança depois de validar o estado atual.
- **Dependências/imports:** `br.com.ferroenavalha.compartilhado.application.SincronizadorOperacoes`; `br.com.ferroenavalha.compartilhado.domain.RecursoNaoEncontradoException`; `br.com.ferroenavalha.compartilhado.domain.TextoNormalizado`; `br.com.ferroenavalha.servico.domain.CategoriaServico`; `br.com.ferroenavalha.servico.domain.Servico`; `br.com.ferroenavalha.servico.repository.ServicoRepository`; `java.util.List`; `java.util.Objects`; `org.springframework.stereotype.Service`.
- **Conceitos envolvidos:** class, caso de uso, injeção de dependências, anotações/HTTP Spring conforme imports acima.
- **Pergunta para defesa:** Qual caso de uso este service coordena e quais contratos ele recebe?

## `AdicionalController`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/servico/controller/AdicionalController.java`](../../backend/src/main/java/br/com/ferroenavalha/servico/controller/AdicionalController.java)
- **Tipo e pacote:** `class` · `br.com.ferroenavalha.servico.controller`
- **Classificação:** MANTER — Recebe HTTP, converte requests em chamadas de aplicação e devolve responses/status.
- **Métodos:**
  - `construtor(AdicionalService adicionalService)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `listar(@RequestParam(required = false) Boolean ativo)` — consulta e devolve registros ou dados calculados.
  - `criar(@Valid @RequestBody AdicionalCreateRequest requisicao)` — cria/guarda o registro após aplicar as regras da operação.
  - `atualizar(@PathVariable String id, @Valid @RequestBody AdicionalUpdateRequest requisicao)` — aplica a mudança depois de validar o estado atual.
- **Dependências/imports:** `br.com.ferroenavalha.servico.application.AdicionalService`; `jakarta.validation.Valid`; `java.util.List`; `org.springframework.http.HttpStatus`; `org.springframework.http.ResponseEntity`; `org.springframework.web.bind.annotation.GetMapping`; `org.springframework.web.bind.annotation.PathVariable`; `org.springframework.web.bind.annotation.PostMapping`; `org.springframework.web.bind.annotation.PutMapping`; `org.springframework.web.bind.annotation.RequestBody`; `org.springframework.web.bind.annotation.RequestMapping`; `org.springframework.web.bind.annotation.RequestParam`; `org.springframework.web.bind.annotation.RestController`.
- **Conceitos envolvidos:** class, Spring MVC, DTO, HTTP, anotações/HTTP Spring conforme imports acima.
- **Pergunta para defesa:** Qual rota ou verbo chega aqui e como este método mantém a regra fora do Controller?

## `AdicionalCreateRequest`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/servico/controller/AdicionalCreateRequest.java`](../../backend/src/main/java/br/com/ferroenavalha/servico/controller/AdicionalCreateRequest.java)
- **Tipo e pacote:** `record` · `br.com.ferroenavalha.servico.controller`
- **Classificação:** MANTER — Recebe HTTP, converte requests em chamadas de aplicação e devolve responses/status.
- **Componentes do record:** `@NotBlank @Size(max = 100) String nome`; `@Min(0) @NotNull Long precoCentavos`; `@Min(0) @Max(180) @NotNull Integer duracaoMinutos`.
- **Métodos:**
  - `AdicionalCreateRequest(@NotBlank @Size(max = 100) String nome, @Min(0) @NotNull Long precoCentavos, @Min(0) @Max(180) @NotNull Integer duracaoMinutos)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
- **Dependências/imports:** `jakarta.validation.constraints.Max`; `jakarta.validation.constraints.Min`; `jakarta.validation.constraints.NotBlank`; `jakarta.validation.constraints.NotNull`; `jakarta.validation.constraints.Size`.
- **Conceitos envolvidos:** record, Spring MVC, DTO, HTTP, imutabilidade superficial, tipos de dados.
- **Pergunta para defesa:** O tipo é request, response, comando ou filtro? Por que seus campos diferem dos tipos próximos?

## `AdicionalResponse`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/servico/controller/AdicionalResponse.java`](../../backend/src/main/java/br/com/ferroenavalha/servico/controller/AdicionalResponse.java)
- **Tipo e pacote:** `record` · `br.com.ferroenavalha.servico.controller`
- **Classificação:** MANTER — Recebe HTTP, converte requests em chamadas de aplicação e devolve responses/status.
- **Componentes do record:** `String id`; `String nome`; `long precoCentavos`; `int duracaoMinutos`; `boolean ativo`.
- **Métodos:**
  - `AdicionalResponse(String id, String nome, long precoCentavos, int duracaoMinutos, boolean ativo)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `de(Adicional adicional)` — mapeia os campos para o tipo da próxima camada.
- **Dependências/imports:** `br.com.ferroenavalha.servico.domain.Adicional`.
- **Conceitos envolvidos:** record, Spring MVC, DTO, HTTP, imutabilidade superficial, tipos de dados.
- **Pergunta para defesa:** O tipo é request, response, comando ou filtro? Por que seus campos diferem dos tipos próximos?

## `AdicionalUpdateRequest`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/servico/controller/AdicionalUpdateRequest.java`](../../backend/src/main/java/br/com/ferroenavalha/servico/controller/AdicionalUpdateRequest.java)
- **Tipo e pacote:** `record` · `br.com.ferroenavalha.servico.controller`
- **Classificação:** MANTER — Recebe HTTP, converte requests em chamadas de aplicação e devolve responses/status.
- **Componentes do record:** `@NotNull @Size(min = 1`; `max = 100) String nome`; `@NotNull @Min(0) Long precoCentavos`; `@NotNull @Min(0) @Max(180) Integer duracaoMinutos`; `@NotNull Boolean ativo`.
- **Métodos:**
  - `AdicionalUpdateRequest(@NotNull @Size(min = 1, max = 100) String nome, @NotNull @Min(0) Long precoCentavos, @NotNull @Min(0) @Max(180) Integer duracaoMinutos, @NotNull Boolean ativo)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
- **Dependências/imports:** `jakarta.validation.constraints.Max`; `jakarta.validation.constraints.Min`; `jakarta.validation.constraints.NotNull`; `jakarta.validation.constraints.Size`.
- **Conceitos envolvidos:** record, Spring MVC, DTO, HTTP, imutabilidade superficial, tipos de dados.
- **Pergunta para defesa:** O tipo é request, response, comando ou filtro? Por que seus campos diferem dos tipos próximos?

## `ServicoController`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/servico/controller/ServicoController.java`](../../backend/src/main/java/br/com/ferroenavalha/servico/controller/ServicoController.java)
- **Tipo e pacote:** `class` · `br.com.ferroenavalha.servico.controller`
- **Classificação:** MANTER — Recebe HTTP, converte requests em chamadas de aplicação e devolve responses/status.
- **Métodos:**
  - `construtor(ServicoService servicoService)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `listar(@RequestParam(required = false) Boolean ativo, @RequestParam(required = false) String busca)` — consulta e devolve registros ou dados calculados.
  - `criar(@Valid @RequestBody ServicoCreateRequest requisicao)` — cria/guarda o registro após aplicar as regras da operação.
  - `atualizar(@PathVariable String id, @Valid @RequestBody ServicoUpdateRequest requisicao)` — aplica a mudança depois de validar o estado atual.
- **Dependências/imports:** `br.com.ferroenavalha.servico.application.ServicoService`; `jakarta.validation.Valid`; `java.util.List`; `org.springframework.http.HttpStatus`; `org.springframework.http.ResponseEntity`; `org.springframework.web.bind.annotation.GetMapping`; `org.springframework.web.bind.annotation.PathVariable`; `org.springframework.web.bind.annotation.PostMapping`; `org.springframework.web.bind.annotation.PutMapping`; `org.springframework.web.bind.annotation.RequestBody`; `org.springframework.web.bind.annotation.RequestMapping`; `org.springframework.web.bind.annotation.RequestParam`; `org.springframework.web.bind.annotation.RestController`.
- **Conceitos envolvidos:** class, Spring MVC, DTO, HTTP, anotações/HTTP Spring conforme imports acima.
- **Pergunta para defesa:** Qual rota ou verbo chega aqui e como este método mantém a regra fora do Controller?

## `ServicoCreateRequest`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/servico/controller/ServicoCreateRequest.java`](../../backend/src/main/java/br/com/ferroenavalha/servico/controller/ServicoCreateRequest.java)
- **Tipo e pacote:** `record` · `br.com.ferroenavalha.servico.controller`
- **Classificação:** MANTER — Recebe HTTP, converte requests em chamadas de aplicação e devolve responses/status.
- **Componentes do record:** `@NotBlank @Size(max = 100) String nome`; `@NotNull CategoriaServico categoria`; `@NotNull @Min(0) Long precoCentavos`; `@NotNull @Min(5) @Max(480) Integer duracaoMinutos`.
- **Métodos:**
  - `ServicoCreateRequest(@NotBlank @Size(max = 100) String nome, @NotNull CategoriaServico categoria, @NotNull @Min(0) Long precoCentavos, @NotNull @Min(5) @Max(480) Integer duracaoMinutos)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
- **Dependências/imports:** `br.com.ferroenavalha.servico.domain.CategoriaServico`; `jakarta.validation.constraints.Max`; `jakarta.validation.constraints.Min`; `jakarta.validation.constraints.NotBlank`; `jakarta.validation.constraints.NotNull`; `jakarta.validation.constraints.Size`.
- **Conceitos envolvidos:** record, Spring MVC, DTO, HTTP, imutabilidade superficial, tipos de dados.
- **Pergunta para defesa:** O tipo é request, response, comando ou filtro? Por que seus campos diferem dos tipos próximos?

## `ServicoResponse`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/servico/controller/ServicoResponse.java`](../../backend/src/main/java/br/com/ferroenavalha/servico/controller/ServicoResponse.java)
- **Tipo e pacote:** `record` · `br.com.ferroenavalha.servico.controller`
- **Classificação:** MANTER — Recebe HTTP, converte requests em chamadas de aplicação e devolve responses/status.
- **Componentes do record:** `String id`; `String nome`; `CategoriaServico categoria`; `long precoCentavos`; `int duracaoMinutos`; `boolean ativo`.
- **Métodos:**
  - `ServicoResponse(String id, String nome, CategoriaServico categoria, long precoCentavos, int duracaoMinutos, boolean ativo)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `de(Servico servico)` — mapeia os campos para o tipo da próxima camada.
- **Dependências/imports:** `br.com.ferroenavalha.servico.domain.CategoriaServico`; `br.com.ferroenavalha.servico.domain.Servico`.
- **Conceitos envolvidos:** record, Spring MVC, DTO, HTTP, imutabilidade superficial, tipos de dados.
- **Pergunta para defesa:** O tipo é request, response, comando ou filtro? Por que seus campos diferem dos tipos próximos?

## `ServicoUpdateRequest`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/servico/controller/ServicoUpdateRequest.java`](../../backend/src/main/java/br/com/ferroenavalha/servico/controller/ServicoUpdateRequest.java)
- **Tipo e pacote:** `record` · `br.com.ferroenavalha.servico.controller`
- **Classificação:** MANTER — Recebe HTTP, converte requests em chamadas de aplicação e devolve responses/status.
- **Componentes do record:** `@NotNull @Size(min = 1`; `max = 100) String nome`; `@NotNull CategoriaServico categoria`; `@NotNull @Min(0) Long precoCentavos`; `@NotNull @Min(5) @Max(480) Integer duracaoMinutos`; `@NotNull Boolean ativo`.
- **Métodos:**
  - `ServicoUpdateRequest(@NotNull @Size(min = 1, max = 100) String nome, @NotNull CategoriaServico categoria, @NotNull @Min(0) Long precoCentavos, @NotNull @Min(5) @Max(480) Integer duracaoMinutos, @NotNull Boolean ativo)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
- **Dependências/imports:** `br.com.ferroenavalha.servico.domain.CategoriaServico`; `jakarta.validation.constraints.Max`; `jakarta.validation.constraints.Min`; `jakarta.validation.constraints.NotNull`; `jakarta.validation.constraints.Size`.
- **Conceitos envolvidos:** record, Spring MVC, DTO, HTTP, imutabilidade superficial, tipos de dados.
- **Pergunta para defesa:** O tipo é request, response, comando ou filtro? Por que seus campos diferem dos tipos próximos?

## `Adicional`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/servico/domain/Adicional.java`](../../backend/src/main/java/br/com/ferroenavalha/servico/domain/Adicional.java)
- **Tipo e pacote:** `class` · `br.com.ferroenavalha.servico.domain`
- **Classificação:** MANTER — Modela estado, vocabulário ou regra de negócio independente do transporte HTTP.
- **Métodos:**
  - `criar(String nome, long precoCentavos, int duracaoMinutos)` — cria/guarda o registro após aplicar as regras da operação.
  - `reconstituir(String id, String nome, long precoCentavos, int duracaoMinutos, boolean ativo)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `atualizar(String novoNome, long novoPrecoCentavos, int novaDuracaoMinutos, boolean novoAtivo)` — aplica a mudança depois de validar o estado atual.
  - `copiar()` — devolve uma cópia/visão sem expor diretamente o estado interno.
  - `id()` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `nome()` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `preco()` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `duracao()` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `ativo()` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `validarId(String id)` — avalia uma regra e informa ou lança a violação correspondente.
  - `validarNome(String nome)` — avalia uma regra e informa ou lança a violação correspondente.
  - `validarDuracao(int minutos)` — avalia uma regra e informa ou lança a violação correspondente.
- **Dependências/imports:** `br.com.ferroenavalha.compartilhado.domain.Dinheiro`; `br.com.ferroenavalha.compartilhado.domain.Duracao`; `br.com.ferroenavalha.compartilhado.domain.RegraExpediente`; `br.com.ferroenavalha.compartilhado.domain.TextoNormalizado`; `br.com.ferroenavalha.compartilhado.domain.ValidacaoException`; `java.util.Objects`; `java.util.UUID`.
- **Conceitos envolvidos:** class, encapsulamento, regra de domínio.
- **Pergunta para defesa:** Qual regra ou contrato esta classe representa e qual camada a chama?

## `CategoriaServico`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/servico/domain/CategoriaServico.java`](../../backend/src/main/java/br/com/ferroenavalha/servico/domain/CategoriaServico.java)
- **Tipo e pacote:** `enum` · `br.com.ferroenavalha.servico.domain`
- **Classificação:** MANTER — Modela estado, vocabulário ou regra de negócio independente do transporte HTTP.
- **Métodos:**
  - `rotulo()` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `deRotulo(String valor)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
- **Dependências/imports:** `br.com.ferroenavalha.compartilhado.domain.ValidacaoException`; `com.fasterxml.jackson.annotation.JsonCreator`; `com.fasterxml.jackson.annotation.JsonValue`.
- **Conceitos envolvidos:** enum, encapsulamento, regra de domínio.
- **Pergunta para defesa:** Qual regra ou contrato esta classe representa e qual camada a chama?

## `Servico`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/servico/domain/Servico.java`](../../backend/src/main/java/br/com/ferroenavalha/servico/domain/Servico.java)
- **Tipo e pacote:** `class` · `br.com.ferroenavalha.servico.domain`
- **Classificação:** MANTER — Modela estado, vocabulário ou regra de negócio independente do transporte HTTP.
- **Métodos:**
  - `criar(String nome, CategoriaServico categoria, long precoCentavos, int duracaoMinutos)` — cria/guarda o registro após aplicar as regras da operação.
  - `reconstituir(String id, String nome, CategoriaServico categoria, long precoCentavos, int duracaoMinutos, boolean ativo)` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `atualizar(String novoNome, CategoriaServico novaCategoria, long novoPrecoCentavos, int novaDuracaoMinutos, boolean novoAtivo)` — aplica a mudança depois de validar o estado atual.
  - `correspondeABusca(String termoNormalizado)` — responde à condição indicada pelo nome.
  - `copiar()` — devolve uma cópia/visão sem expor diretamente o estado interno.
  - `id()` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `nome()` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `categoria()` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `preco()` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `duracao()` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `ativo()` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `validarId(String id)` — avalia uma regra e informa ou lança a violação correspondente.
  - `validarNome(String nome)` — avalia uma regra e informa ou lança a violação correspondente.
  - `validarCategoria(CategoriaServico categoria)` — avalia uma regra e informa ou lança a violação correspondente.
  - `validarDuracao(int minutos)` — avalia uma regra e informa ou lança a violação correspondente.
- **Dependências/imports:** `br.com.ferroenavalha.compartilhado.domain.Dinheiro`; `br.com.ferroenavalha.compartilhado.domain.Duracao`; `br.com.ferroenavalha.compartilhado.domain.RegraExpediente`; `br.com.ferroenavalha.compartilhado.domain.TextoNormalizado`; `br.com.ferroenavalha.compartilhado.domain.ValidacaoException`; `java.util.Objects`; `java.util.UUID`.
- **Conceitos envolvidos:** class, encapsulamento, regra de domínio.
- **Pergunta para defesa:** Qual regra ou contrato esta classe representa e qual camada a chama?

## `AdicionalRepositoryMemoria`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/servico/infrastructure/AdicionalRepositoryMemoria.java`](../../backend/src/main/java/br/com/ferroenavalha/servico/infrastructure/AdicionalRepositoryMemoria.java)
- **Tipo e pacote:** `class` · `br.com.ferroenavalha.servico.infrastructure`
- **Classificação:** MANTER — Implementa persistência em memória, cópia segura ou sincronização da aplicação.
- **Métodos:**
  - `construtor()` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `reiniciarCatalogoPadrao()` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `listarTodos()` — consulta e devolve registros ou dados calculados.
  - `buscarPorId(String id)` — consulta e devolve registros ou dados calculados.
  - `inserir(Adicional adicional)` — cria/guarda o registro após aplicar as regras da operação.
  - `atualizar(Adicional adicional)` — aplica a mudança depois de validar o estado atual.
- **Dependências/imports:** `br.com.ferroenavalha.compartilhado.domain.CodigoErro`; `br.com.ferroenavalha.compartilhado.domain.ConflitoNegocioException`; `br.com.ferroenavalha.compartilhado.domain.RecursoNaoEncontradoException`; `br.com.ferroenavalha.servico.domain.Adicional`; `br.com.ferroenavalha.servico.repository.AdicionalRepository`; `java.util.LinkedHashMap`; `java.util.List`; `java.util.Map`; `java.util.Optional`; `java.util.concurrent.locks.ReadWriteLock`; `java.util.concurrent.locks.ReentrantReadWriteLock`; `org.springframework.stereotype.Repository`.
- **Conceitos envolvidos:** class, infraestrutura, coleções/concorrência quando indicado nos imports, anotações/HTTP Spring conforme imports acima.
- **Pergunta para defesa:** Que operações compõem este contrato e por que a implementação fica em infrastructure?

## `ServicoRepositoryMemoria`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/servico/infrastructure/ServicoRepositoryMemoria.java`](../../backend/src/main/java/br/com/ferroenavalha/servico/infrastructure/ServicoRepositoryMemoria.java)
- **Tipo e pacote:** `class` · `br.com.ferroenavalha.servico.infrastructure`
- **Classificação:** MANTER — Implementa persistência em memória, cópia segura ou sincronização da aplicação.
- **Métodos:**
  - `construtor()` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `reiniciarCatalogoPadrao()` — implementa o comportamento identificado pelo nome dentro da responsabilidade da classe.
  - `listarTodos()` — consulta e devolve registros ou dados calculados.
  - `buscarPorId(String id)` — consulta e devolve registros ou dados calculados.
  - `inserir(Servico servico)` — cria/guarda o registro após aplicar as regras da operação.
  - `atualizar(Servico servico)` — aplica a mudança depois de validar o estado atual.
- **Dependências/imports:** `br.com.ferroenavalha.compartilhado.domain.CodigoErro`; `br.com.ferroenavalha.compartilhado.domain.ConflitoNegocioException`; `br.com.ferroenavalha.compartilhado.domain.RecursoNaoEncontradoException`; `br.com.ferroenavalha.servico.domain.CategoriaServico`; `br.com.ferroenavalha.servico.domain.Servico`; `br.com.ferroenavalha.servico.repository.ServicoRepository`; `java.util.LinkedHashMap`; `java.util.List`; `java.util.Map`; `java.util.Optional`; `java.util.concurrent.locks.ReadWriteLock`; `java.util.concurrent.locks.ReentrantReadWriteLock`; `org.springframework.stereotype.Repository`.
- **Conceitos envolvidos:** class, infraestrutura, coleções/concorrência quando indicado nos imports, anotações/HTTP Spring conforme imports acima.
- **Pergunta para defesa:** Que operações compõem este contrato e por que a implementação fica em infrastructure?

## `AdicionalRepository`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/servico/repository/AdicionalRepository.java`](../../backend/src/main/java/br/com/ferroenavalha/servico/repository/AdicionalRepository.java)
- **Tipo e pacote:** `interface` · `br.com.ferroenavalha.servico.repository`
- **Classificação:** MANTER — Define o contrato de consulta e persistência usado pelos casos de uso.
- **Métodos:** contrato declarativo; ver assinaturas no arquivo.
- **Dependências/imports:** `br.com.ferroenavalha.servico.domain.Adicional`; `java.util.List`; `java.util.Optional`.
- **Conceitos envolvidos:** interface, infraestrutura, coleções/concorrência quando indicado nos imports.
- **Pergunta para defesa:** Que operações compõem este contrato e por que a implementação fica em infrastructure?

## `ServicoRepository`

- **Arquivo:** [`backend/src/main/java/br/com/ferroenavalha/servico/repository/ServicoRepository.java`](../../backend/src/main/java/br/com/ferroenavalha/servico/repository/ServicoRepository.java)
- **Tipo e pacote:** `interface` · `br.com.ferroenavalha.servico.repository`
- **Classificação:** MANTER — Define o contrato de consulta e persistência usado pelos casos de uso.
- **Métodos:** contrato declarativo; ver assinaturas no arquivo.
- **Dependências/imports:** `br.com.ferroenavalha.servico.domain.Servico`; `java.util.List`; `java.util.Optional`.
- **Conceitos envolvidos:** interface, infraestrutura, coleções/concorrência quando indicado nos imports.
- **Pergunta para defesa:** Que operações compõem este contrato e por que a implementação fica em infrastructure?

## `SnapshotAdicionalTest`

- **Arquivo:** [`backend/src/test/java/br/com/ferroenavalha/agendamento/domain/SnapshotAdicionalTest.java`](../../backend/src/test/java/br/com/ferroenavalha/agendamento/domain/SnapshotAdicionalTest.java)
- **Tipo e pacote:** `class` · `br.com.ferroenavalha.agendamento.domain`
- **Classificação:** MANTER — Teste automatizado do cenário indicado pelo nome da classe e dos métodos @Test.
- **Métodos:** contrato declarativo; ver assinaturas no arquivo.
- **Dependências/imports:** `org.junit.jupiter.api.Assertions.assertEquals`; `org.junit.jupiter.api.Assertions.assertThrows`; `br.com.ferroenavalha.compartilhado.domain.Dinheiro`; `br.com.ferroenavalha.compartilhado.domain.Duracao`; `br.com.ferroenavalha.servico.domain.Adicional`; `org.junit.jupiter.api.Test`.
- **Conceitos envolvidos:** class, encapsulamento, regra de domínio, JUnit 5, asserções ou integração conforme imports.
- **Pergunta para defesa:** Que comportamento este teste protege e qual regressão ele detecta?

## `ArquiteturaModularTest`

- **Arquivo:** [`backend/src/test/java/br/com/ferroenavalha/arquitetura/ArquiteturaModularTest.java`](../../backend/src/test/java/br/com/ferroenavalha/arquitetura/ArquiteturaModularTest.java)
- **Tipo e pacote:** `class` · `br.com.ferroenavalha.arquitetura`
- **Classificação:** MANTER — Teste automatizado do cenário indicado pelo nome da classe e dos métodos @Test.
- **Métodos:** contrato declarativo; ver assinaturas no arquivo.
- **Dependências/imports:** `com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses`; `com.tngtech.archunit.core.importer.ClassFileImporter`; `com.tngtech.archunit.core.importer.ImportOption`; `com.tngtech.archunit.lang.ArchRule`; `org.junit.jupiter.api.Test`.
- **Conceitos envolvidos:** class, JUnit 5, asserções ou integração conforme imports.
- **Pergunta para defesa:** Que comportamento este teste protege e qual regressão ele detecta?

## `DinheiroTest`

- **Arquivo:** [`backend/src/test/java/br/com/ferroenavalha/compartilhado/domain/DinheiroTest.java`](../../backend/src/test/java/br/com/ferroenavalha/compartilhado/domain/DinheiroTest.java)
- **Tipo e pacote:** `class` · `br.com.ferroenavalha.compartilhado.domain`
- **Classificação:** MANTER — Teste automatizado do cenário indicado pelo nome da classe e dos métodos @Test.
- **Métodos:** contrato declarativo; ver assinaturas no arquivo.
- **Dependências/imports:** `org.junit.jupiter.api.Assertions.assertEquals`; `org.junit.jupiter.api.Assertions.assertThrows`; `org.junit.jupiter.api.Test`.
- **Conceitos envolvidos:** class, encapsulamento, regra de domínio, JUnit 5, asserções ou integração conforme imports.
- **Pergunta para defesa:** Que comportamento este teste protege e qual regressão ele detecta?

## `DuracaoTest`

- **Arquivo:** [`backend/src/test/java/br/com/ferroenavalha/compartilhado/domain/DuracaoTest.java`](../../backend/src/test/java/br/com/ferroenavalha/compartilhado/domain/DuracaoTest.java)
- **Tipo e pacote:** `class` · `br.com.ferroenavalha.compartilhado.domain`
- **Classificação:** MANTER — Teste automatizado do cenário indicado pelo nome da classe e dos métodos @Test.
- **Métodos:** contrato declarativo; ver assinaturas no arquivo.
- **Dependências/imports:** `org.junit.jupiter.api.Assertions.assertEquals`; `org.junit.jupiter.api.Assertions.assertThrows`; `org.junit.jupiter.api.Test`.
- **Conceitos envolvidos:** class, encapsulamento, regra de domínio, JUnit 5, asserções ou integração conforme imports.
- **Pergunta para defesa:** Que comportamento este teste protege e qual regressão ele detecta?

## `EmailTest`

- **Arquivo:** [`backend/src/test/java/br/com/ferroenavalha/compartilhado/domain/EmailTest.java`](../../backend/src/test/java/br/com/ferroenavalha/compartilhado/domain/EmailTest.java)
- **Tipo e pacote:** `class` · `br.com.ferroenavalha.compartilhado.domain`
- **Classificação:** MANTER — Teste automatizado do cenário indicado pelo nome da classe e dos métodos @Test.
- **Métodos:** contrato declarativo; ver assinaturas no arquivo.
- **Dependências/imports:** `org.junit.jupiter.api.Assertions.assertEquals`; `org.junit.jupiter.api.Assertions.assertThrows`; `org.junit.jupiter.api.Test`.
- **Conceitos envolvidos:** class, encapsulamento, regra de domínio, JUnit 5, asserções ou integração conforme imports.
- **Pergunta para defesa:** Que comportamento este teste protege e qual regressão ele detecta?

## `IntervaloHorarioTest`

- **Arquivo:** [`backend/src/test/java/br/com/ferroenavalha/compartilhado/domain/IntervaloHorarioTest.java`](../../backend/src/test/java/br/com/ferroenavalha/compartilhado/domain/IntervaloHorarioTest.java)
- **Tipo e pacote:** `class` · `br.com.ferroenavalha.compartilhado.domain`
- **Classificação:** MANTER — Teste automatizado do cenário indicado pelo nome da classe e dos métodos @Test.
- **Métodos:** contrato declarativo; ver assinaturas no arquivo.
- **Dependências/imports:** `org.junit.jupiter.api.Assertions.assertFalse`; `org.junit.jupiter.api.Assertions.assertTrue`; `java.time.LocalDate`; `java.time.LocalTime`; `org.junit.jupiter.api.Test`.
- **Conceitos envolvidos:** class, encapsulamento, regra de domínio, JUnit 5, asserções ou integração conforme imports.
- **Pergunta para defesa:** Que comportamento este teste protege e qual regressão ele detecta?

## `RecursoNaoEncontradoExceptionTest`

- **Arquivo:** [`backend/src/test/java/br/com/ferroenavalha/compartilhado/domain/RecursoNaoEncontradoExceptionTest.java`](../../backend/src/test/java/br/com/ferroenavalha/compartilhado/domain/RecursoNaoEncontradoExceptionTest.java)
- **Tipo e pacote:** `class` · `br.com.ferroenavalha.compartilhado.domain`
- **Classificação:** MANTER — Teste automatizado do cenário indicado pelo nome da classe e dos métodos @Test.
- **Métodos:** contrato declarativo; ver assinaturas no arquivo.
- **Dependências/imports:** `org.junit.jupiter.api.Assertions.assertEquals`; `org.junit.jupiter.api.Test`.
- **Conceitos envolvidos:** class, encapsulamento, regra de domínio, JUnit 5, asserções ou integração conforme imports.
- **Pergunta para defesa:** Que comportamento este teste protege e qual regressão ele detecta?

## `TextoNormalizadoTest`

- **Arquivo:** [`backend/src/test/java/br/com/ferroenavalha/compartilhado/domain/TextoNormalizadoTest.java`](../../backend/src/test/java/br/com/ferroenavalha/compartilhado/domain/TextoNormalizadoTest.java)
- **Tipo e pacote:** `class` · `br.com.ferroenavalha.compartilhado.domain`
- **Classificação:** MANTER — Teste automatizado do cenário indicado pelo nome da classe e dos métodos @Test.
- **Métodos:** contrato declarativo; ver assinaturas no arquivo.
- **Dependências/imports:** `org.junit.jupiter.api.Assertions.assertEquals`; `org.junit.jupiter.api.Test`.
- **Conceitos envolvidos:** class, encapsulamento, regra de domínio, JUnit 5, asserções ou integração conforme imports.
- **Pergunta para defesa:** Que comportamento este teste protege e qual regressão ele detecta?

## `SincronizadorOperacoesCriticasTest`

- **Arquivo:** [`backend/src/test/java/br/com/ferroenavalha/compartilhado/infrastructure/SincronizadorOperacoesCriticasTest.java`](../../backend/src/test/java/br/com/ferroenavalha/compartilhado/infrastructure/SincronizadorOperacoesCriticasTest.java)
- **Tipo e pacote:** `class` · `br.com.ferroenavalha.compartilhado.infrastructure`
- **Classificação:** MANTER — Teste automatizado do cenário indicado pelo nome da classe e dos métodos @Test.
- **Métodos:** contrato declarativo; ver assinaturas no arquivo.
- **Dependências/imports:** `org.junit.jupiter.api.Assertions.assertEquals`; `java.util.ArrayList`; `java.util.List`; `java.util.concurrent.CountDownLatch`; `java.util.concurrent.ExecutorService`; `java.util.concurrent.Executors`; `java.util.concurrent.TimeUnit`; `java.util.concurrent.atomic.AtomicInteger`; `org.junit.jupiter.api.Test`.
- **Conceitos envolvidos:** class, infraestrutura, coleções/concorrência quando indicado nos imports, JUnit 5, asserções ou integração conforme imports.
- **Pergunta para defesa:** Que comportamento este teste protege e qual regressão ele detecta?

## `ApiHttpIntegrationTest`

- **Arquivo:** [`backend/src/test/java/br/com/ferroenavalha/integracao/ApiHttpIntegrationTest.java`](../../backend/src/test/java/br/com/ferroenavalha/integracao/ApiHttpIntegrationTest.java)
- **Tipo e pacote:** `class` · `br.com.ferroenavalha.integracao`
- **Classificação:** MANTER — Teste automatizado do cenário indicado pelo nome da classe e dos métodos @Test.
- **Métodos:**
  - `criarQuandoLiberar(CountDownLatch inicio, String corpo)` — verifica a situação descrita no nome do teste e protege contra regressão.
  - `enviar(HttpMethod metodo, String caminho, String corpo)` — verifica a situação descrita no nome do teste e protege contra regressão.
- **Dependências/imports:** `org.junit.jupiter.api.Assertions.assertEquals`; `org.junit.jupiter.api.Assertions.assertNotNull`; `org.junit.jupiter.api.Assertions.assertTrue`; `com.fasterxml.jackson.databind.JsonNode`; `com.fasterxml.jackson.databind.ObjectMapper`; `java.time.LocalDate`; `java.util.List`; `java.util.concurrent.CountDownLatch`; `java.util.concurrent.ExecutorService`; `java.util.concurrent.Executors`; `java.util.concurrent.Future`; `org.junit.jupiter.api.Test`; `org.springframework.beans.factory.annotation.Autowired`; `org.springframework.boot.test.context.SpringBootTest`; `org.springframework.boot.test.web.client.TestRestTemplate`; `org.springframework.http.HttpEntity`; `org.springframework.http.HttpHeaders`; `org.springframework.http.HttpMethod`; `org.springframework.http.HttpStatus`; `org.springframework.http.HttpStatusCode`; `org.springframework.http.MediaType`; `org.springframework.http.ResponseEntity`.
- **Conceitos envolvidos:** class, JUnit 5, asserções ou integração conforme imports, anotações/HTTP Spring conforme imports acima.
- **Pergunta para defesa:** Que comportamento este teste protege e qual regressão ele detecta?
