# Sincronização com o GitHub

O destino é `https://github.com/henriquegalotte98/mapa-da-comunidade.git`, branch `main`. O processo roda neste PC, usando a autenticação Git do usuário atual; não armazena tokens no código.

## Funcionamento

1. Verifica alterações a cada 15 segundos e aguarda pelo menos 45 segundos sem novas edições.
2. Exclui arquivos ignorados e verifica caminhos/conteúdo sensível.
3. Executa os testes de API/domínio e o build web. O CI executa também a interface e o Android depois do push.
4. Confirma que os arquivos não mudaram durante a verificação.
5. Confere que o remoto não avançou, cria um commit identificável e executa um push normal.

Não faz push forçado, rebase, exclusão do remoto ou troca automática de branch. Uma falha impede o envio e aparece no log. A checagem de segredos é uma proteção adicional, não uma garantia absoluta; mantenha credenciais somente no `.env` ignorado.

## Comandos

```bash
npm run repo:check
npm run repo:sync -- --dry-run
npm run repo:sync
npm run repo:watch
```

A simulação verifica alterações sem criar commit ou enviar. Quando não há alterações locais, uma execução normal pode reenviar commits pendentes. O PC precisa estar ligado, com sessão do usuário e internet. Edite o código neste workspace; arquivos de outras pastas não são observados.

## Windows

Instale explicitamente com `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/install-repo-sync.ps1`. A tarefa **MapaComunidade-GitHub-Sync** inicia com o login do usuário e roda em segundo plano. A instalação não é executada por `npm install` nem ao clonar o repositório.

Para pausar, crie um arquivo vazio `.tools/repo-sync.paused`. Para retomar, remova somente esse arquivo. A documentação e os logs privados em `.tools/repo-sync.log` não entram no Git.

Para remover a tarefa: `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/install-repo-sync.ps1 -Remove`.

Se o remoto tiver mudanças de outro desenvolvedor, a sincronização aguarda. Inspecione `git status` e integre conscientemente as alterações antes de retomar. Em branches de trabalho, use commits e pull requests normalmente.

## O que é automático no servidor

Pushes e pull requests acionam o CI. Tags de versão acionam o workflow de distribuição. O processo **não faz deploy automático na Vercel nem instala aplicativos em aparelhos**; essas operações permanecem separadas do envio do código.
