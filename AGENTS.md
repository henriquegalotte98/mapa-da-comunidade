# Orientação do projeto

O proprietário autorizou o repositório público `henriquegalotte98/mapa-da-comunidade` e a sincronização automática deste workspace. O processo local observa apenas `main`, verifica arquivos, executa testes/build e usa push normal. Não faz deploy na Vercel nem instalação em aparelhos automaticamente.

- Nunca publique `.env`, `.tools`, backups, tokens, chaves, banco ou capturas de usuários reais. Use as imagens fictícias versionadas em `tests/fixtures` e `docs/assets`.
- Preserve os controles de acesso e a separação entre moderação, andamento e primeira resposta do órgão.
- Não invente resultados, autoria ou um histórico retrospectivo de commits. Registre a validação executada e os limites reais.
- Para uma tarefa longa na branch `main`, pause o sincronizador enquanto há alterações incompletas. Crie `.tools/repo-sync.paused` somente se ainda não existir e remova apenas uma pausa criada por você, ao concluir a verificação. Uma pausa existente pode ter sido pedida pelo usuário e deve ser respeitada.
- Ao concluir mudanças de código, execute os testes adequados e o build. `npm run repo:sync` envia alterações verificadas ao remoto autorizado; conflitos exigem integração consciente, nunca `push --force`.
- A publicação do repositório não autoriza operações sobre outros repositórios ou divulgação de credenciais. Mudanças no app e sua publicação continuam seguindo o escopo pedido pelo usuário.

Consulte `docs/DESENVOLVIMENTO.md` e `docs/SINCRONIZACAO.md` para os comandos.
