# Entrega e verificação — atualizado em 29/11/2026

## Estado atual · versão 0.4.0

Moderação antes da publicação, calamidades verificadas, prazo de 48 horas, estrelas, notificações, barra de status e dois painéis. [Fluxos e limites dos avisos Android](MODERACAO.md). Publicada e instalada no S23 (versionCode 5). Os registros anteriores permanecem íntegros e passam a pendentes, sem aprovação automática. APK salvo no aparelho: `/sdcard/Download/mapa-da-comunidade-v0.4.0.apk`.

Validação: seis testes de API/domínio, 18 testes Playwright desktop/mobile, um teste Android de fusos e datas e a recarga totalmente offline aprovados. Evidências: `artifacts/public-release-v04-verification.json` e `artifacts/android-v04-verification.json`. APK público corresponde ao local, SHA-256 `d8947b72345eae9ba77ed31c189611b371c06916d596b612c07d6072f016481c`. Quatro ocorrências preservadas e pendentes no painel real. Plugin Android registrado e opções de notificação conferidas no S23; a permissão de notificações permanece desativada até o usuário ativá-la pelo sino. A tela de acesso original do aparelho foi restaurada após a conferência; nenhum registro público de teste foi criado.

## Entrega anterior · versão 0.3.1

Correção publicada e instalada: botão Adicionar ocorrência acima do mapa, publicação disponível para cidadãos e representantes, menu inferior com legendas menores sem encostar. APK no aparelho: `/sdcard/Download/mapa-da-comunidade-v0.3.1.apk`. Verificações: `artifacts/android-v031-verification.json` e `artifacts/public-release-verification.json`; cinco testes de API/domínio e dois testes de navegador desktop/mobile aprovados.

## Entrega anterior · versão 0.3.0

Publicada na mesma URL estável e instalada no S23. Arquivo no aparelho: `/sdcard/Download/mapa-da-comunidade-v0.3.0.apk`. APK local: `artifacts/mapa-da-comunidade-debug.apk`; pacote web: `artifacts/mapa-da-comunidade-web.zip`.

Implementados: contas com login/senha e recuperação por código; proteção de perfis antigos; representantes individuais gerenciados pelo administrador; filtros Minhas ocorrências, complementos e cancelamento preservando originais; notificações internas; seis cores distintas para os pinos; novo visual e quatro abas inferiores; rascunhos offline com foto e reenvio automático; publicações de calamidades com necessidades, ofertas de materiais/trabalho e conversas privadas; avisos oficiais do INMET por região.

Verificações desta versão:

- **5 cenários de API/domínio aprovados**, incluindo recuperação, rotação de código, revogação de sessões, papéis institucionais, autoria, notificações, privacidade de conversas, idempotência e paginação de mensagens.
- **12 testes de navegador aprovados** em desktop e viewport mobile: perfis, fotos, mapas, pinos, calamidades, ofertas e chat entre duas pessoas, contas em outro contexto e recuperação, rascunhos e envio único após reconexão.
- Build web recarregado com o navegador **totalmente offline**, preservando foto e formulário no IndexedDB. A falha de correspondência do cache por cabeçalhos Vary foi corrigida e o teste final passou. Evidência: `artifacts/offline-shell-verification.json`.
- Verificação real com Neon e Cloudinary: contas, recuperação, publicação com foto, ofertas, chat privado, atualização de status e notificações. As fixtures e a imagem temporária foram removidas. Evidência: `artifacts/community-services-verification.json`.
- INMET real disponível; filtro regional, início e validade conferidos com a fonte oficial/CAP em horário de Brasília. A API publicada retornou HTTP 200 e dois avisos para a posição de verificação. Falhas de fonte e ausência de avisos têm apresentações distintas.
- S23: quatro abas, seis cores na legenda, calamidades, inbox e INMET inspecionados, preservando o acesso e sem criar registros de teste no aparelho. Evidências: `artifacts/android-v03-verification.json`, `artifacts/android-v03-final.png`, `artifacts/android-disasters-v03.png`, `artifacts/android-climate-v03.png`.
- Dois acessos independentes no site publicado continuam carregando o mesmo registro e a mesma foto. **Quatro registros anteriores** foram comparados à cópia privada: relato, imagem e coordenadas preservados.
- APK com assinatura v1/v2 válida, versão nativa **0.3.0**, `versionCode=3`, **7.358.795 bytes**. SHA-256 conferido no PC, no download público e em Downloads do S23: `8dd11035d98e9d326ff583ec1e2974de51a46eef29c8695e8c8732d6a406f40f`.
- `/account`, `/notifications`, `/disasters`, `/conversations` e `/weather` publicados e respondendo HTTP 200 com sessão válida. Cache offline `/sw.js` e download também verificados. Evidência: `artifacts/public-release-verification.json`.

Pendências atuais: push nativo, anexos de chat, recuperação automática por e-mail, envio em segundo plano com app fechado, testes de carga e limpeza automática de uploads abandonados. Câmera/galeria e retomada após encerramento durante captura ainda merecem uma rodada manual completa. A privacidade do chat é imposta por autorização da API; não foi implementada criptografia de ponta a ponta.

As seções abaixo ficam como histórico das versões anteriores. O README descreve os fluxos e comandos atuais.

## Histórico · versão 0.2.0 online

- Landing: https://mapa-da-comunidade.vercel.app/.
- Aplicação: https://mapa-da-comunidade.vercel.app/app.html.
- API: https://mapa-da-comunidade.vercel.app/api.
- APK: https://mapa-da-comunidade.vercel.app/downloads/mapa-da-comunidade.apk.
- No S23: `/sdcard/Download/mapa-da-comunidade-v0.2.0.apk`; instalado com `versionCode=2` e `versionName=0.2.0`.
- Clientes 0.2.0 usam a mesma API HTTPS. A versão 0.1.0 continua local e precisa ser atualizada nos demais celulares.
- Uma ocorrência real foi importada do S23. A foto foi comparada por SHA-256 e é idêntica à original; relato, coordenadas, ID e data original também foram preservados. O perfil cidadão real foi retomado no aparelho. Nenhum perfil de teste foi criado para a verificação publicada.
- Dois contextos independentes de navegador (cidadão e representante autenticado) e o S23 carregaram o mesmo pino e a mesma imagem do servidor. O cidadão não recebeu formulário de edição; a instituição recebeu. O status do registro real não foi alterado nessa conferência.
- Landing, aplicação, health da API e download retornaram HTTP 200 sem exigir login na Vercel. `.env` e backup privado do aparelho não são servidos pelo site.
- Assinatura v1/v2 validada. Tamanho: **7.334.463 bytes**; SHA-256: `c458632c2464e158ebd2f52f0e451ea3090c8bcbe0d91fe01dd186111bfa6603`. Conferido entre arquivo local, download público e Downloads do S23.
- Executados novamente: **3 testes de API/limpeza e 6 testes de navegador**, todos aprovados. A suíte de navegador força modo local somente nos contextos de teste, sem tocar na ocorrência pública.
- Evidências: `artifacts/shared-occurrence-verification.json`, `artifacts/shared-clients-verification.json`, `artifacts/android-shared-verification.json`, `artifacts/public-release-verification.json`, `artifacts/shared-map-citizen.png`, `artifacts/shared-map-independent.png`, `artifacts/android-shared.png`.

As seções históricas abaixo descrevem a entrega inicial local. Consulte o README para comandos e pendências vigentes. Publicação e compartilhamento deixaram de ser pendências; permanecem os testes manuais de câmera/galeria, recuperação de perfil entre aparelhos, concorrência e limpeza automática de uploads abandonados.

## Arquivos

Workspace: `<workspace-local>\Projetos aulas\Hackathon\Meio ambiente`.

| Resultado | Caminho relativo ao workspace |
|---|---|
| APK Android assinado para teste | `artifacts/mapa-da-comunidade-debug.apk` |
| APK disponível à landing | `public/downloads/mapa-da-comunidade.apk` e `dist/downloads/mapa-da-comunidade.apk` |
| Site compilado (landing e aplicação) | `dist/index.html`, `dist/app.html`, `dist/assets/`, `dist/config.js` |
| Pacote web para hospedar | `artifacts/mapa-da-comunidade-web.zip` |
| Guia de execução e configuração | `README.md` |
| Escopo e frentes futuras | `docs/PROJETO.md` |
| Migração PostgreSQL | `migrations/001_initial.sql` |
| Configuração de serviços sem segredos | `.env.example` |
| Configuração pública dos clientes | `public/config.js` |
| Relatório de assinatura | `artifacts/apk-signature.txt` |
| Hash e teste do download do build web | `artifacts/smoke-web.json` |
| Verificação do Neon real | `artifacts/neon-verification.json` |
| Integração real Neon + Cloudinary | `artifacts/services-verification.json`, `artifacts/cloudinary-verification.json` |
| Localização e mapa sem exemplos no S23 | `artifacts/device-location-verification.json`, `artifacts/android-region.png` |
| Versões efetivamente usadas | `artifacts/versions.json` e `package-lock.json` |
| Teste físico do Android | `artifacts/device-test.json`, `artifacts/android-teste.png`, `artifacts/android-final.png` |
| Capturas desktop e celular | `artifacts/demo-desktop.png`, `artifacts/demo-mobile.png`, `artifacts/landing-desktop.png`, `artifacts/landing-mobile.png` |
| Imagem de teste | `artifacts/imagem-teste.png` |
| Relatório Playwright | `playwright-report/index.html` |

## Ambiente

Pasta inicialmente vazia, sem trabalho anterior a preservar. Node 24.22.0, npm 11.19.1 via `npm.cmd` (PowerShell bloqueava `npm.ps1`), Temurin JDK 21.0.11+10, SDK/target Android 35, build-tools 35.0.0, Gradle Wrapper 8.14.3, Android Gradle Plugin 8.7.2. Capacitor core/CLI/Android 7.6.11, Camera 7.0.5, Geolocation 7.1.8, Leaflet 1.9.4, Vite 6.4.6. Não foi necessário instalar JDK ou SDK. Dependências npm foram instaladas e fixadas no lockfile; a instalação reportou zero vulnerabilidades naquele momento.

O APK usa `br.org.mapadacomunidade.app`, API mínima 23 (Android 6), assinatura Android Debug RSA 2048. `apksigner verify` confirmou assinatura v1 e v2. O build gerou avisos de dependências e Gradle, sem erros; o verificador mostra avisos de metadados JAR sem proteção v1, com assinatura v2 validada para o APK.

## Testes executados

- `npm.cmd run build`: compilação da landing e aplicação.
- `npm.cmd test`: 2 testes aprovados. Fluxo de API com Express real e PostgreSQL emulado em pg-mem: perfis de mesmo nome com UUIDs diferentes; papel enviado pelo cliente ignorado; sessão obrigatória; CORS da origem Android permitido e origem desconhecida bloqueada; credencial institucional incorreta recusada; cidadão recebe 403 ao mudar status; representante autenticado atualiza; exigência de destino e motivo; assinatura de upload; bloqueio de formato e tamanho inválidos; bloqueio de upload de outro perfil; rejeição de assinatura forjada; recuperação de upload cuja resposta se perdeu; reenvio não duplica registro nem histórico; leitura do novo status como cidadão; preservação do relato e imagem; revogação de sessão institucional. Teste separado verifica BEGIN, ROLLBACK e liberação da conexão em falha no histórico.
- `npm.cmd run test:e2e`: 4 testes aprovados, Chrome real em desktop (1440×960) e viewport mobile Pixel 7. Criar perfil, sair, criar outro com o mesmo nome, retomar o primeiro, decodificar PNG real, visualizar prévia, informar posição manual, salvar, abrir pino, atualizar como banca, exigir destino, consultar histórico e retornar ao cidadão, recarregar preservando dados. Nenhum erro JavaScript ou overflow horizontal detectado. Landing e download conferidos; bytes recebidos têm o mesmo SHA-256 do APK.
- `npm.cmd run android:build`: APK debug compilado e assinado pelo Gradle, com HTML/JS/CSS locais e plugins nativos. A pasta de download da landing é excluída dos assets do Android para evitar incorporar um APK anterior dentro do novo.
- `adb install -r`: instalação bem-sucedida em Samsung **SM-S911B**, Android informado pelo aparelho: **17**. `am start -W` retornou `Status: ok`.
- `node scripts/test-device.js`: fluxo funcional em WebView real do aparelho: perfil, imagem PNG de teste, coordenadas manuais, salvamento, troca para banca, mudança para Em atendimento, histórico, retorno ao cidadão e persistência ao recarregar. Os botões nativos Tirar foto e Galeria estão presentes. A imagem foi enviada pelo input do WebView via automação; isso não valida o seletor nativo nem a câmera física. O depurador apresentou deslocamento de coordenadas com o teclado; o teste recolhe o teclado e usa toque ADB quando a acessibilidade está disponível, ou aciona o botão HTML visível pelo DOM.
- `node scripts/smoke-web.js`: verifica o **build de produção servido por HTTP local**: landing, aplicação, configuração de demonstração e download íntegro. Resultado e SHA-256 no JSON de evidência.
- O APK final foi reinstalado no mesmo celular e o processo foi encerrado e reaberto: perfil, status Em atendimento e duas entradas de histórico permaneceram disponíveis. Não houve necessidade de apagar os dados do app.

SHA-256 do APK atualizado: `b6ca56adfb52828c8ca65561c3af352ac2676ab74b2e2dde8452ca15e7174c2b`. Tamanho: 14.724.035 bytes. O hash corresponde às cópias de download em `public` e `dist`; dados atuais do download em `artifacts/smoke-web.json`.

## Atualização: região do dispositivo e remoção dos exemplos

- O mapa agora solicita a localização ao abrir e centraliza na região atual do aparelho. Se não houver permissão ou posição, mantém a navegação manual com visão geral do Brasil. Uma resposta tardia do GPS não sobrescreve uma escolha manual de local.
- Novas instalações começam com zero ocorrências. A migração local remove os dois exemplos antigos e os registros conhecidos dos testes automatizados, preservando perfis e ocorrências manuais.
- `npm.cmd test`: **3 testes aprovados**, incluindo a verificação de que a limpeza preserva registros manuais.
- `npm.cmd run test:e2e`: **6 testes aprovados**, incluindo centralização na localização concedida, mapa inicialmente vazio e alternativa manual quando a localização é negada, em desktop e mobile.
- APK atualizado instalado no S23. A localização foi autorizada durante o uso; a inspeção do WebView confirmou a centralização pela posição real e **zero ocorrências**. Nenhum registro novo foi criado para essa verificação.
- Cloudinary autenticado e preset assinado criado. `scripts/verify-services.js` confirmou upload assinado real, vínculo ao registro no Neon, bloqueio da atualização pelo cidadão, atualização institucional e leitura do histórico. A ocorrência, perfil e imagem temporários foram removidos ao concluir.

As primeiras execuções revelaram uma imagem de fixture inválida e uma leitura de sessão prematura no teste; as fixtures e a espera foram corrigidas. As execuções finais aprovadas substituem esses resultados. O contraste dos ícones da barra de status foi corrigido após inspeção física, e o ícone do aplicativo foi personalizado.

## O que depende de configuração ou teste manual

1. **Neon — configuração concluída após a entrega inicial:** `DATABASE_URL` salva somente no `.env` local; migração aplicada no serviço. `scripts/verify-neon.js` confirmou conexão TLS, inserção temporária de perfil/ocorrência/histórico, exigência de destino por constraint, restauração do status após falha no histórico e atualização válida com bloqueio de linha. Todos os dados do teste foram removidos por ROLLBACK. Evidência em `artifacts/neon-verification.json`. Concorrência e fluxo completo via API online ainda não foram validados.
2. **Cloudinary — concluído:** credenciais validadas, preset assinado `mapa_comunidade_signed_v1` configurado e upload real exercitado junto à API/Neon. A verificação removeu sua imagem temporária. O limite de 5 MB é validado no cliente/API, não por um limite individual de preset.
3. **Institucional online — concluído localmente:** login e senha gerados, hash scrypt configurado e autenticação, papel e revogação validados. Acesso salvo somente em `.tools/institution-access.txt`. A banca de demonstração é separada e não concede privilégios na API online.
4. **Sincronização:** definir uma API HTTPS comum em `public/config.js`, CORS com a origem pública e as origens Capacitor; recompilar o APK. Depois executar: cidadão cria na web → Android abre o mesmo pino → representante altera → cidadão confirma status e histórico. Esse fluxo entre clientes online não foi executado.
5. **Hardware:** localização real autorizada e centralização automática testadas no S23. Negação testada no navegador. Ainda é necessário testar manualmente câmera nativa, seletor da galeria e retomada após o Android encerrar o app durante a câmera. O fluxo manual por coordenadas já foi testado.
6. **Publicação:** autorização do responsável, conta/projeto Vercel e domínio estável. Landing e download estão prontos e verificados localmente; nada foi publicado. É possível publicar somente a demonstração, sem Neon/Cloudinary. A configuração e o roteamento em ambiente Vercel real ainda dependem da implantação autorizada. Criar o QR code do material somente após definir a URL estável da landing.

Calamidade pública e avisos climáticos foram descritos no material do projeto e não são funções ativas desta entrega. Limitações do protótipo: lista online de até 1.000 registros recentes, uma credencial institucional configurável, sem recuperação de perfil entre aparelhos e sem rotina automática de limpeza de uploads abandonados.
