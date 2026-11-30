# Qualidade e evidências

O objetivo é permitir que a banca confira resultados reproduzíveis, em vez de depender somente de capturas de tela.

## Verificações

| Camada | Como conferir |
| --- | --- |
| API e domínio | `npm test`: acesso, imagens assinadas, histórico, idempotência, contas, chat, moderação, estrelas, prazo e privacidade. |
| Interface | `npm run test:e2e`: desktop/mobile com banco isolado, fotos, rascunhos, aprovação, validação, conversas e alertas. |
| Android | `cd android` e `./gradlew testDebugUnitTest`: interpretação de datas/fusos do INMET. |
| Web offline | Após build, `node scripts/verify-offline-shell.js`: preservação de foto e formulário após recarga sem rede. |
| Conteúdo público | `npm run repo:check`: caminhos privados e possíveis credenciais. |
| CI | [GitHub Actions](https://github.com/henriquegalotte98/mapa-da-comunidade/actions): execuções, resultados, relatórios, build e APK. |

Na entrega 0.4.0, antes da preparação do repositório, passaram 6 cenários de API/domínio, 18 testes de navegador e 1 Android, além do fluxo offline. A preparação do repositório acrescenta uma verificação automatizada de publicação; a contagem atual aparece na execução de `npm test` e nos logs do CI.

Os testes não cobrem todos os comportamentos de um produto em produção. Ainda são necessários testes de carga, maior cobertura de dispositivos e testes manuais de câmera/galeria, retomada após encerramento e entrega de notificações sob restrições de bateria.

## Evidências visuais

As imagens do README vêm dos testes isolados e usam conteúdo fictício. Os relatórios de cada execução ficam nos artefatos do workflow. Não são publicados bancos, tokens, sessões nem capturas da localização de usuários reais.

O histórico Git começa na publicação deste workspace; as entregas anteriores são descritas no `CHANGELOG.md`, sem criar retrospectivamente um histórico de commits fictício.
