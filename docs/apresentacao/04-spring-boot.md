# 4. Spring Boot e integração HTTP

## Inicialização e composição

`FerroENavalhaApplication` chama `SpringApplication.run`. `@SpringBootApplication` ativa a configuração
automática e a descoberta de componentes a partir de `br.com.ferroenavalha`. O servidor embarcado usa
a porta `8080` (`application.properties`). `ConfiguracaoDominio` publica políticas e relógio com
`@Configuration` e `@Bean`.

`@Service` registra casos de uso; `@Repository` registra implementações de persistência; `@Component`
registra os adaptadores e o sincronizador. O Spring injeta as dependências requeridas nos construtores.

## Mapeamento REST

Controllers como `AgendamentoController` usam `@RestController` e `@RequestMapping("/api/agendamentos")`.
Métodos `@GetMapping`, `@PostMapping`, `@PutMapping`, `@PatchMapping` e `@DeleteMapping` ligam verbo e
caminho a operações Java. `@PathVariable` lê o identificador da URL; `@RequestParam` lê filtros; e
`@RequestBody` converte JSON em DTO. `ResponseEntity` define explicitamente respostas `201`, `204` e
outros códigos.

## Validação de DTO

`@Valid` dispara validação Bean Validation no DTO de entrada. `@NotBlank` exige texto preenchido,
`@NotNull` exige valor, `@Size` restringe texto/lista, `@Min`/`@Max` restringem números e `@Email`
valida o formato de email. A validação protege a fronteira HTTP; o domínio também protege invariantes
quando é chamado fora do Controller.

## Erros coerentes

`@RestControllerAdvice` em `TratadorGlobalExcecoes` aplica handlers globais. Cada `@ExceptionHandler`
converte exceções de domínio, validação de DTO, JSON ilegível, parâmetros inválidos e rotas
inexistentes no JSON `ErroResponse` definido no OpenAPI. A configuração evita enviar stack trace.

## Jackson e serialização

Jackson converte JSON e records. `spring.jackson.deserialization.fail-on-unknown-properties=true`
rejeita propriedades extras para preservar o contrato. `@JsonCreator` e `@JsonValue` em
`CategoriaServico` mantêm rótulos de categoria iguais ao contrato (por exemplo, `"Corte"`).
`@JsonFormat` e `@DateTimeFormat` definem formatos explícitos de data/hora no request de agendamento.

## CORS e arquivos estáticos

No modo integrado, HTML, CSS, JavaScript e `/api` usam a mesma origem, então o navegador não precisa
de CORS. A configuração CORS que existia no backend foi removida após a adoção desse fluxo: ela não
era usada pela interface e seu `apiBaseUrl` relativo não suportava uma origem separada por si só. Maven
copia `../dist` para `static/`; o auto-config do Spring serve esses arquivos. As rotas da interface
usam hash (`/#/agenda` etc.), portanto continuam no documento raiz sem fallback de rota no servidor.
Se futuramente a UI for servida de outra origem, será preciso configurar CORS e a URL da API em conjunto.

## Anotações externas encontradas

| Anotação | Contexto real |
| --- | --- |
| `@SpringBootApplication` | ponto de entrada; auto-configuração e varredura de componentes. |
| `@RestController`, `@RequestMapping` | Controllers JSON e prefixos `/api/...`. |
| `@GetMapping`, `@PostMapping`, `@PutMapping`, `@PatchMapping`, `@DeleteMapping` | verbos REST dos Controllers. |
| `@RequestBody`, `@PathVariable`, `@RequestParam`, `@Valid` | conversão e validação de requests. |
| `@Service`, `@Repository`, `@Component` | descoberta de serviços, repositórios e adaptadores. |
| `@Configuration`, `@Bean` | composição da política de domínio e do relógio. |
| `@RestControllerAdvice`, `@ExceptionHandler` | padronização global de erros. |
| `@Autowired` | injeção em campos de teste Spring; produção usa injeção por construtor. |
| `@SpringBootTest` | sobe contexto e servidor HTTP real para integração. |
| `@JsonCreator`, `@JsonValue`, `@JsonFormat`, `@DateTimeFormat` | conversão JSON e datas. |
| `@NotBlank`, `@NotNull`, `@Size`, `@Min`, `@Max` | restrições de DTO. |
| `@UniqueElements` | exige que os IDs de adicionais no request de agendamento não se repitam. |

Há também anotações JUnit `@Test` e anotações de composição do ArchUnit nos testes. O inventário
completo de arquivos mostra os locais de cada grupo.

`@Email` não está em uso nos DTOs atuais; a validação do endereço passa pelo value object `Email` no
domínio. Não se deve confundir essa classe Java com a anotação Bean Validation.

Os imports externos adicionais são organizados por uso: Spring MVC (`ResponseEntity`, status e
anotações de rota), exceções de parsing/binding Spring entregues ao advice global, APIs Jakarta para
validação, Jackson para JSON, `DateTimeFormat` para query/formatação de datas, e Spring Test/JUnit/
ArchUnit nos testes. O inventário por arquivo lista os nomes totalmente qualificados importados,
incluindo os tipos concretos usados por cada handler e teste.
