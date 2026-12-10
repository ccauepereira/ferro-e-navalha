# Spring Boot: o que realmente acontece

P4.4 registra que o professor autorizou framework no backend. Java 21 e Spring Boot são usados; o frontend permanece HTML/CSS/JavaScript puro. Não há MySQL. Este material descreve somente componentes presentes.

## Inicialização e contexto

`FerroENavalhaApplication.main` chama `SpringApplication.run`. `@SpringBootApplication` habilita auto-configuração e component scan no pacote raiz. O contexto constrói Controllers, Services, repositórios/adapters e injetáveis; servidor web embarcado expõe a aplicação. `ConfiguracaoDominio` usa `@Configuration` e métodos `@Bean` para compor relógio, cálculo, fábrica, Specifications e calculadora.

Um **bean** é um objeto gerenciado pelo contexto Spring. A aplicação ainda é Java: objetos e métodos normais; a anotação registra ou configura sua criação. Injeção de dependência é fornecer colaboradores, aqui principalmente pelo construtor. Inversão de controle é a ideia mais ampla de que o framework controla composição/ciclo de vida.

## A fronteira HTTP

`AgendamentoController` tem `@RestController` e rota base; `@GetMapping`, `@PostMapping`, `@PutMapping`, `@PatchMapping`, `@DeleteMapping` associam verbos e caminhos a métodos. `@PathVariable` lê ID do caminho, `@RequestParam` lê filtros, `@RequestBody` recebe JSON. `ResponseEntity` define status explícito. Controller converte request em comando e domínio em response; ele não deve calcular preço nem manipular Map.

Jackson converte JSON em records de request e responses. Não confunda desserialização (JSON → Java) com validação (`@Valid`) ou regra de domínio. `AgendamentoRequest` pode impor forma/limites da entrada; `FabricaAgendamento` e entidades preservam invariantes quando chamadas de outro caminho.

## Jakarta Bean Validation

Restrições como `@NotBlank`, `@NotNull`, `@Size`, `@Min`, `@Max` e `@Email` nos records são verificadas pelo mecanismo Bean Validation quando o argumento usa `@Valid`. Se violadas, Spring interrompe o caminho antes do Service e o `TratadorGlobalExcecoes` forma a resposta coerente. Validação declarativa não substitui regra como disponibilidade ou vínculo existente.

## Errors e arquivos estáticos

`@RestControllerAdvice` intercepta erros de Controller, Bean Validation, JSON/rota e falhas inesperadas, devolvendo `ErroResponse` sem stack trace ao consumidor. Isso separa exceção Java interna do contrato HTTP externo.

Maven copia `dist/` para recursos `/static`, e Spring MVC serve os arquivos junto com `/api`, na mesma origem. `src/` é fonte de verdade; primeiro executar `node scripts/build.mjs`. Isso não significa deploy nem banco.

## Confusões comuns

- `@Service` não garante que qualquer método seja regra de negócio; a classe deve realmente coordenar o caso de uso.
- `@Repository` pode marcar componente Spring, mas a interface `ClienteRepository` é o contrato; `ClienteRepositoryMemoria` é a implementação.
- `@Valid` valida DTO de entrada, não disponibilidade em outro repositório.
- Servidor embarcado é processo HTTP local executado no teste; não equivale a ambiente publicado.
- `spring-boot-starter-web` fornece o caminho HTTP/MVC; não é framework do frontend.

Detalhamento de anotações e mapeamentos existente: [`docs/apresentacao/04-spring-boot.md`](../apresentacao/04-spring-boot.md). Consulte também [`02-mapa-do-codigo.md`](02-mapa-do-codigo.md).
