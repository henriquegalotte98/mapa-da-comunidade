<p align="center"><img src="docs/assets/capa.svg" alt="Mapa da Comunidade — cuidado que conecta pessoas" width="100%"></p>

<p align="center">
  <a href="https://github.com/henriquegalotte98/mapa-da-comunidade/actions/workflows/ci.yml"><img alt="Testes automáticos" src="https://github.com/henriquegalotte98/mapa-da-comunidade/actions/workflows/ci.yml/badge.svg"></a>
  <img alt="Versão 0.4.0" src="https://img.shields.io/badge/vers%C3%A3o-0.4.0-17634f">
  <img alt="Node.js 24" src="https://img.shields.io/badge/Node.js-24-43853d">
  <img alt="Android e Web" src="https://img.shields.io/badge/plataformas-Web%20%2B%20Android-28677a">
</p>

<p align="center">
  <a href="https://mapa-da-comunidade.vercel.app/app.html"><b>Experimentar na web</b></a> ·
  <a href="https://mapa-da-comunidade.vercel.app/downloads/mapa-da-comunidade.apk"><b>Baixar APK</b></a> ·
  <a href="docs/AVALIACAO.md"><b>Guia para examinadores</b></a> ·
  <a href="docs/ARQUITETURA.md"><b>Arquitetura</b></a>
</p>

# Um registro pode começar uma mudança

**Equipe Codezilla · Hackathon Jovem Programador 2026.** Nossa [landing page](https://mapa-da-comunidade.vercel.app/) apresenta o time e dá acesso à aplicação web e ao APK. [Créditos e implementação da landing](docs/LANDING-CODEZILLA.md).

O **Mapa da Comunidade** é um protótipo funcional de hackathon ambiental que aproxima cidadãos, moderadores e pessoas dispostas a ajudar. A comunidade registra problemas com foto e localização, acompanha a resposta dos órgãos e organiza apoio a situações de calamidade.

O compromisso do projeto aparece no fluxo: publicação com moderação humana, histórico preservado, prazos visíveis, conversas privadas e informação climática com fonte identificada. O mesmo código atende navegador e aplicativo Android.

## Conheça o aplicativo

<table>
  <tr><th>Ocorrências e andamento</th><th>Consulta de status</th><th>Ajuda por conversa</th></tr>
  <tr>
    <td width="33%" valign="top"><img src="docs/assets/ocorrencia.png" alt="Ocorrência fictícia com foto, classificação e histórico" width="100%"></td>
    <td width="33%" valign="top"><img src="docs/assets/painel-status.png" alt="Painel com filtros, etapas e prazo de resposta em um teste isolado" width="100%"></td>
    <td width="33%" valign="top"><img src="docs/assets/conversas.png" alt="Conversa de teste entre pessoas que combinam uma oferta de ajuda" width="100%"></td>
  </tr>
</table>

As capturas usam **dados fictícios de testes isolados**. Credenciais, backups e dados reais dos usuários não fazem parte deste repositório.

## O que já funciona

| Área | Entrega na versão 0.4.0 |
| --- | --- |
| Comunidade | Registro com foto e localização; mapa na região do dispositivo, quando autorizado; filtros e seis cores de andamento. |
| Moderação | Envios pendentes acessíveis ao autor e ao moderador; aprovação e classificação obrigatórias antes do mapa público. |
| Prestação de contas | Histórico, complementos do autor, cancelamento sem apagar o original e identificação do operador. |
| Prazo de resposta | Padrão de **48 horas após aprovação**, com ajuste justificado, indicação de atraso e registro da primeira resposta do órgão. |
| Acompanhamento | Estrelas para seguir ocorrências, notificações ao autor e seguidores, barra de etapas e painel de consulta. |
| Rede de apoio | Necessidades de água, alimentos, roupas, abrigo, materiais e mão de obra; validação presencial ou por videochamada registrada pelo moderador. |
| Conversas | Ofertas de ajuda e chat privado entre os participantes, com persistência e controle de acesso. |
| Clima | Avisos oficiais do INMET com fonte, abrangência e validade; popup regional e notificações opcionais no Android. |
| Acesso e continuidade | Login recuperável, proteção de perfis antigos, operadores individuais e rascunhos offline com foto. |

## Para a banca

1. Abra o [aplicativo web](https://mapa-da-comunidade.vercel.app/app.html) ou instale o [APK para avaliação](https://mapa-da-comunidade.vercel.app/downloads/mapa-da-comunidade.apk).
2. Consulte o [roteiro de demonstração](docs/AVALIACAO.md), com os papéis, resultados esperados e limites do protótipo.
3. Explore o [fluxo de moderação](docs/MODERACAO.md), a [arquitetura](docs/ARQUITETURA.md) e o [histórico de entregas](CHANGELOG.md).
4. Confira os [testes no GitHub Actions](https://github.com/henriquegalotte98/mapa-da-comunidade/actions). Cada execução tem resultado e artefatos próprios; o selo acima reflete o estado real.

O acesso de moderador deve ser solicitado à equipe por um canal privado. Não há senha administrativa pública. Para experimentar sem afetar o ambiente compartilhado, use o **modo de demonstração local** descrito abaixo.

## Executar localmente

Requisitos: **Node.js 24**, npm e Git. Para Android: **JDK 21, SDK 35 e `ANDROID_HOME`**.

```bash
git clone https://github.com/henriquegalotte98/mapa-da-comunidade.git
cd mapa-da-comunidade
npm ci
npm run dev
```

Abra `http://127.0.0.1:5173/app.html`. A configuração original aponta para a API compartilhada. Para uma avaliação totalmente local, altere **`apiBase: ''` em `public/config.js`** antes de usar o app: o banner identifica a demonstração e os dados ficam somente no navegador. Esse modo permite demonstrar cidadão, moderação, ofertas e conversas em perfis locais.

Para executar sua própria API e banco, siga [Desenvolvimento e configuração](docs/DESENVOLVIMENTO.md). O arquivo [`.env.example`](.env.example) contém apenas nomes e exemplos; as chaves reais são fornecidas fora do Git.

## Verificar e gerar entregáveis

```bash
npm test                 # API, permissões, moderação, prazos e privacidade
npm run test:e2e         # interface desktop/mobile, com banco isolado
npm run build           # build web e cache offline
npm run android:build   # APK de teste em artifacts/
npm run package:web     # pacote web em artifacts/
```

No Windows, use `npm.cmd` se o PowerShell bloquear `npm.ps1`. Os testes de navegador precisam de Chrome instalado ou de `npx playwright install chromium`, com `PW_CHANNEL=chromium`. A suite usa uma API em memória e não cria exemplos no banco público.

Na entrega 0.4.0 foram aprovados **6 cenários de API/domínio**, **18 testes de navegador**, **1 teste Android de datas/fusos** e a recarga completamente offline. Os workflows repetem a verificação em novas alterações e guardam relatórios, build web e APK. [Detalhes da validação](docs/QUALIDADE.md).

## Organização do código

```text
src/             Interface, mapas, acesso, rascunhos e notificações
server/          API, autorização, moderação, prazos e integrações
api/             Entrada da API para hospedagem na Vercel
migrations/      Evolução aditiva e transacional do PostgreSQL
android/         Projeto Capacitor e notificações nativas
tests/           Testes isolados, interface e imagem fictícia
public/          Configuração pública e arquivos estáticos
scripts/         Build, verificação, distribuição e sincronização
docs/            Roteiro da banca, arquitetura, operação e evidências
.github/         CI, distribuição de versões e modelos de colaboração
```

## Código atualizado, histórico verificável

Este workspace pode sincronizar alterações com o GitHub por `npm run repo:watch`. Após uma pausa nas edições, o processo verifica arquivos, executa testes e build, cria um commit e envia para `main`. Se houver conflito, erro de teste ou possível segredo, o envio é interrompido. Também existe `npm run repo:sync` para uma execução manual.

No PC principal, a tarefa de sincronização pode iniciar com o login do Windows. Não há credenciais dentro do script; o Git utiliza o acesso já configurado no sistema. Em outros computadores, a instalação é explícita. [Como funciona, pausar e consultar os logs](docs/SINCRONIZACAO.md).

**Sincronizar o repositório não publica automaticamente a web em produção.** O GitHub Actions valida o código; a publicação existente na Vercel e a distribuição no celular continuam etapas identificáveis. As tags `v*` acionam a geração de uma versão para avaliação.

## Limites apresentados com transparência

- É um protótipo de hackathon, com APK de assinatura debug para testes; não é uma versão homologada para uso emergencial.
- O moderador registra a validação humana. O software não realiza nem comprova automaticamente uma visita ou chamada de vídeo.
- Os avisos do app **não são o canal Cell Broadcast da Defesa Civil**. Com o app fechado, as consultas Android são periódicas, a partir de 15 minutos, sujeitas a rede e bateria. Som, vibração e exibição dependem das permissões e configurações; não há garantia de tocar no silencioso.
- O prazo é para a primeira resposta, não para resolução. Atraso fica visível; não gera multa ou cobrança externa automática.
- O chat usa consultas periódicas e não oferece anexos. Não há FCM configurado nem recuperação automática de conta por e-mail.

## Documentação e colaboração

[Roteiro de avaliação](docs/AVALIACAO.md) · [Arquitetura](docs/ARQUITETURA.md) · [Desenvolvimento](docs/DESENVOLVIMENTO.md) · [Qualidade](docs/QUALIDADE.md) · [Moderação](docs/MODERACAO.md) · [Contribuição](CONTRIBUTING.md) · [Segurança](SECURITY.md)

**Responsável pelo repositório:** [Henrique Galotte](https://github.com/henriquegalotte98). A autoria de contribuições futuras permanece registrada no Git. Código disponibilizado para avaliação acadêmica; uma licença geral de reutilização ainda não foi definida.
