# 7. Dependências e plugins

O projeto evita dependências de banco, autenticação e ORM. O backend usa o Spring Boot 3.4.5 definido
no parent e Java 21. A lista efetiva está em [`../../backend/pom.xml`](../../backend/pom.xml).

## Dependências

| Dependência | Finalidade e uso | Obrigatória? Efeito ao remover |
| --- | --- | --- |
| `spring-boot-starter-web` | Spring MVC, Jackson e servidor HTTP embarcado; usado pelos Controllers, JSON e arquivos estáticos. | Sim para API e servidor em uma aplicação. Sem ela não há endpoints nem servidor web. |
| `spring-boot-starter-validation` | Jakarta Bean Validation; valida records de request com `@Valid`, `@NotBlank`, limites etc. | Sim para as restrições declarativas atuais; sem ela as anotações não validam no HTTP. |
| `spring-boot-starter-test` (test) | JUnit 5, Spring Test, TestRestTemplate e assertions/mocks de teste. | Necessária para suíte Maven; removê-la quebra compilação/execução dos testes. |
| `archunit-junit5` (test) | Testes arquiteturais em `ArquiteturaModularTest`. | Apenas teste; removê-la exigiria reescrever ou eliminar as verificações de fronteira modular. |

O BOM do parent Spring Boot escolhe versões compatíveis dos starters. ArchUnit e ferramentas de
qualidade têm versões declaradas no POM. Não há driver de banco nem biblioteca de migração.

## Plugins Maven

| Plugin | Uso/configuração | Efeito ao remover |
| --- | --- | --- |
| `spring-boot-maven-plugin` | Executa `spring-boot:run` e empacota JAR executável com dependências. | Aplicação pode compilar como JAR comum, mas perde o fluxo simples de execução/empacotamento. |
| `maven-compiler-plugin` | Parâmetros de nomes habilitados e `-Xlint:all,-processing`, compilação Java 21. | Configuração explícita e lint desaparecem; pode afetar binding por nome e diagnósticos. |
| `jacoco-maven-plugin` | Instrumenta testes, publica relatório HTML/XML e impõe 85% de linhas em domínio/aplicação. | Perde-se cobertura e gate. O percentual não representa comportamento não testado por si só. |
| `maven-checkstyle-plugin` | Verifica estilo em main e testes no `verify`, usando `config/checkstyle/checkstyle.xml`. | Formatação deixa de ser validada automaticamente. |
| `maven-pmd-plugin` | Analisa regras estáticas de `config/pmd/pmd-ruleset.xml`. | Alertas de padrões de código deixam de falhar o build. |
| `spotbugs-maven-plugin` | Analisa bytecode com esforço máximo e filtro versionado. | Perde-se a análise adicional de defeitos prováveis. |

Plugins e ferramentas de análise não são bibliotecas de runtime. Maven inclui os recursos estáticos
copiados de `../dist` por sua fase padrão de recursos (além de `src/main/resources`); isso não requer
plugin de cópia adicional.

## O que foi deliberadamente excluído

MySQL, PostgreSQL, H2, Hibernate, JPA, Flyway, SQL, Docker, Spring Security, JWT e microsserviços não
fazem parte da entrega. A configuração CORS do P2 foi removida no P3, pois UI e API são servidas na
mesma origem. Não houve dependências adicionadas ou removidas no POM. O runtime fica simples e os
dados continuam apenas na memória.
