# Diretrizes de desenvolvimento do backend

Estas regras valem para todos os arquivos Java em `backend/src/main/java` e `backend/src/test/java`. Mantenha as exigências de Clean Code, SOLID, Design Patterns e Engenharia de Software definidas no `AGENTS.md` da raiz.

## Formatação Java

- Use indentação de quatro espaços por nível; não use tabs.
- Limite as linhas a 120 caracteres. Quebre expressões longas quando isso melhorar a leitura.
- Mantenha parâmetros de métodos e construtores na assinatura sempre que couberem. Se precisar quebrar, mantenha o primeiro parâmetro na linha da assinatura e alinhe os demais para facilitar a leitura.
- Mantenha juntos os argumentos de chamadas que couberem. Não coloque cada argumento em uma linha automaticamente.
- Use chaves K&R: a chave de abertura fica na linha da declaração ou do fluxo de controle; `else` e `catch` ficam junto à chave de fechamento anterior.
- Preserve a compactação de expressões simples. Evite linhas vazias logo após a abertura de métodos ou antes de retornos diretos.
- Use linhas vazias para separar etapas ou conceitos distintos.
- Evite comentários redundantes, banners decorativos e divisões artificiais. Use Javadoc apenas quando o contrato ou comportamento não for evidente pelo nome e assinatura.
- Preserve o comportamento e as regras de domínio ao formatar. Priorize a legibilidade, sem reduzir linhas a qualquer custo.

O Checkstyle em `config/checkstyle/checkstyle.xml` verifica indentação, chaves K&R e o limite de 120 caracteres durante `./mvnw verify`, incluindo os fontes de teste.
