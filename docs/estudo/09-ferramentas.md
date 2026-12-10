# Ferramentas e verificação

## Maven e Maven Wrapper

`backend/pom.xml` descreve Java 21, dependências, plugins, resources e fases. O Maven resolve dependências, compila (`compile`), compila testes (`test-compile`), executa testes (`test`) e `verify` roda os gates de qualidade. `./mvnw` fixa Maven Wrapper sem depender de instalação global. `clean` remove saída anterior `target/`; não apaga os arquivos fonte.

## Suítes do projeto

| Comando | O que cobre | O que não prova sozinho |
| :--- | :--- | :--- |
| `node scripts/build.mjs` | Gera `dist/` a partir de `src/` | Não é compilador estático/tipo |
| `node testes/unidade-dominio.mjs` | 8 grupos: integridade build, regras/safety, dinheiro, expediente, concorrência local/domínio, payments/storage, OpenAPI | Não inicia browser ou Java Spring |
| `node testes/contrato-api-http.mjs` | 9 grupos no adapter HTTP simulado, paridade dos 24 métodos, DTOs/errors/no fallback | Servidor Java real não é o alvo deste script |
| `PLAYWRIGHT_PATH=... node testes/e2e-playwright.mjs` | 17 grupos Chromium, 7 rotas, formulário, CRUD, erro, resumo, teclado, responsividade | Não representa todos os navegadores/leitores de tela |
| `cd backend && ./mvnw clean verify` | 29 testes Java: domínio, HTTP integrado, concorrência e ArchUnit; JaCoCo, Checkstyle, PMD, SpotBugs | Cobertura não prova todo caminho de uso correto |

Para E2E, instale Playwright no ambiente de estudo, informe o caminho do módulo e garanta Chromium disponível. Não precisa adicionar dependência ao `package.json` do projeto. Os testes Maven iniciam servidor embarcado efêmero para API; isso não é deploy e não inicia MySQL.

## JUnit e teste de integração

JUnit executa assertions e lifecycle de teste. O starter de testes traz Mockito como dependência transitiva, mas não há uso de mocks Mockito nos testes atuais; não o apresente como conceito aplicado. `ApiHttpIntegrationTest` inicia Spring/Tomcat em porta aleatória e chama endpoints com HTTP; esse teste cruza contexto, Controller, validação, Service e Repository. A suíte não requer banco.

## ArchUnit

`ArquiteturaModularTest` importa classes e afirma regras de dependência de pacote. Ele verifica estrutura arquitetural, não regras de negócio como preço.

## JaCoCo

Plugin instrumenta código durante testes; HTML fica em `backend/target/site/jacoco/index.html`, XML/CSV na mesma pasta. Relate numerator/denominator e tipo de contador. O build configura mínimo de **85% de linhas para pacotes domain/application conforme regra do POM**. Cobertura de linha/instrução/branch não mede qualidade sem casos relevantes; linha executada pode ter condição nunca testada.

## Checkstyle, PMD e SpotBugs

- **Checkstyle:** convenções de formatação Java, executado com testes em `verify`, regra raiz do backend.
- **PMD:** padrões estáticos/configurados no ruleset do projeto.
- **SpotBugs:** análise de bytecode procurando padrões de defeitos prováveis.

São gates complementares; passar não prova requisitos funcionais. Leia primeiro o aviso/erro, classe e regra; evite silenciar regra sem entender o motivo.

## OpenAPI

`docs/openapi.yaml` registra caminhos, operações, schemas e códigos HTTP. Teste unitário do contrato checa inconsistências de schema; teste HTTP verifica comportamento selecionado. OpenAPI descreve contrato, não executa a API.

## Git, branches e autoria

Antes da finalização, revisar `git status`, `git diff --check`, commits e ancestry após `git fetch origin`. O commit do Ariel `13fd8c0` deve ser ancestral do resultado final sem `rebase`, `squash` ou force push; conteúdo adaptado no diretório não é o mesmo que preservar autoria/histórico. O relatório final registra hash real da `main` remota após push.

`git merge` preserva os commits parent; FF move o ponteiro quando uma história contém a outra. Push comum pode ser recusado por proteção de branch; não contornar com força.

## GitHub Actions, build e deploy

Nesta árvore não há arquivos `.github/workflows/`; portanto **não há CI GitHub Actions versionada para explicar**. Build local é `node scripts/build.mjs` + Maven. `scripts/servir-local.sh` é execução integrada local, não deploy. Nesta missão não se publica artefato nem ambiente; não afirmar que um deploy aconteceu.

## Auditoria de segredo e arquivos

Antes de publicar: revisar `git diff`, executar scanners existentes se configurados, buscar padrões de tokens/credenciais sem imprimir valores, verificar `.gitignore` para `target`, logs e artefatos locais. Não apresentar conteúdo de arquivos secretos na documentação. O projeto não adiciona dependências nesta fase.

## Resultados verificados nesta revisão

| Verificação | Resultado |
| :--- | :--- |
| `node scripts/build.mjs` | Concluído; os quatro artefatos `dist/` foram gerados a partir de `src/`. |
| `node testes/unidade-dominio.mjs` | 8/8 grupos aprovados. |
| `node testes/contrato-api-http.mjs` | 9/9 grupos aprovados; adapter e paridade dos 24 métodos. |
| `PLAYWRIGHT_PATH=... node testes/e2e-playwright.mjs` | 17/17 grupos Chromium aprovados, incluindo prioridade visual nos níveis 0 e 5, cartão semântico e quatro viewports. |
| `./mvnw clean verify` | BUILD SUCCESS, 29 testes, zero falhas/erros; HTTP integrado (6), concorrência (teste dedicado e cenário HTTP) e arquitetura (2). |
| Checkstyle / PMD / SpotBugs | 0 violações Checkstyle; PMD passou; SpotBugs: 0 achados e 0 erros. |
| JaCoCo total | Linhas: 1163/1352 (86,0%); instruções: 5311/6413 (82,8%); branches: 213/420 (50,7%); métodos: 356/390 (91,3%); complexidade: 392/600 (65,3%). |
| JaCoCo gate de pacotes `domain`/`application` | Limite configurado atendido no `verify`; cobertura agregada global não substitui esse gate por pacote. |
| Git / segredos | `.gitignore` ignora `backend/target`; busca por nomes/conteúdo de credenciais não encontrou arquivos ou padrões. O hash remoto final e a ancestry de Ariel são informados após push. |

Cobertura mede execução, não suficiência das assertions. O relatório HTML detalhado fica em `backend/target/site/jacoco/index.html` depois do build e não é versionado.
