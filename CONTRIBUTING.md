# Como contribuir

Comece pelo [guia de desenvolvimento](docs/DESENVOLVIMENTO.md). Use dados fictícios no ambiente local; os testes automatizados têm banco em memória.

1. Crie uma branch a partir de `main` para uma mudança com objetivo claro.
2. Preserve os controles de acesso: pendentes só para autor/moderador; conversas só para participantes.
3. Execute os testes afetados, `npm test` e `npm run build`. Para interface, rode Playwright em celular e desktop.
4. Abra um pull request descrevendo o problema, o resultado e a validação. Inclua capturas sem dados pessoais.
5. Atualize documentação e `CHANGELOG.md` quando o comportamento mudar.

Não inclua `.env`, tokens, cópias do banco, chaves de assinatura nem capturas de usuários reais. `npm run repo:check` verifica os arquivos públicos. Ative os hooks locais com `git config core.hooksPath .githooks`.

A sincronização automática do PC principal atua apenas em `main`. Em uma branch de trabalho, utilize commits e pull requests normalmente; o sincronizador aguarda e não altera sua branch.
