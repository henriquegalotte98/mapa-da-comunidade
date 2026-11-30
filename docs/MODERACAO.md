# Moderação, acompanhamento e alertas · 0.4.0

## Publicação

Todo envio começa **Pendente**, inclusive os registros anteriores à versão 0.4.0. O autor vê os próprios envios e o moderador vê todos. Outros cidadãos só recebem dados de registros **Aprovados** pela API, inclusive ao consultar um endereço direto. O mapa desenha somente ocorrências aprovadas e não canceladas, além de pedidos de ajuda aprovados e abertos. A alteração preserva fotos, relatos e históricos anteriores; não aprova registros automaticamente.

O acesso institucional existente abre o **Painel de moderação** pelo botão **Moderar envios** ou pelo menu do perfil. O moderador classifica a categoria, registra o parecer, define o prazo e aprova ou rejeita. Também altera o andamento depois da aprovação. As ações são registradas com identidade e horário. Novos pedidos de ajuda só aceitam ofertas após aprovação, com método **Presencial** ou **Videochamada** e um registro da verificação. O sistema registra a declaração do moderador; não realiza nem comprova uma visita ou chamada automaticamente.

## Prazo e consulta

O padrão aprovado pelo usuário é **48 horas corridas desde a aprovação**, para a **primeira resposta do órgão**, sem promessa de resolução nesse prazo. O moderador pode ajustar a quantidade de horas mediante justificativa; a referência permanece a aprovação original. O formulário **Primeira resposta do órgão** registra o conteúdo e o horário da resposta efetiva. Alterar o andamento ou encaminhar não encerra o prazo.

O **Painel de status** permite buscar por protocolo, categoria ou descrição e filtrar por moderação, andamento, autoria, estrela ou atraso. A barra de etapas e o cartão de prazo aparecem na consulta individual e no painel. Respostas tardias continuam identificadas como tardias. Cancelados e não aprovados têm etapas próprias, sem sugerir atendimento concluído.

## Notificações

O autor recebe notificações de moderação, andamento e resposta. A estrela **Curtir e acompanhar**, nos detalhes de um pin, inscreve outros cidadãos nas atualizações. A inscrição é idempotente e pode ser desfeita; não expõe a lista de seguidores. O cancelamento também avisa os seguidores. Um prazo vencido gera um aviso único para autor e seguidores durante as consultas ao serviço, sem duplicar a cada leitura. Não há multa, cobrança ou escalonamento externo automático.

No sino, ative **Notificações neste aparelho e avisos do INMET**. O Android solicita permissão e usa canais separados para atualizações comuns e avisos regionais. A consulta em segundo plano usa JobScheduler com período mínimo de 15 minutos, sujeito a rede, bateria, Doze e restrições do sistema. O token da sessão fica no armazenamento privado do aplicativo, com backup desativado, e é removido do serviço no logout/desativação. Uma sessão expirada exige novo login. O serviço usa a última localização fornecida no app; não rastreia localização continuamente em segundo plano.

Com o app aberto, avisos regionais oficiais atuais abrem um popup vermelho com fonte, período e orientações. Som e vibração dependem de permissão e configurações; no navegador o som também depende de interação prévia. Avisos vencidos, consultas nacionais sem posição ou cache com falha na fonte não disparam o popup. A leitura evita repetir o mesmo aviso, e revisões de validade/severidade podem gerar nova exibição.

**Não é Cell Broadcast, não é o serviço da Defesa Civil, não garante entrega imediata, tela cheia com o app fechado nem tocar no silencioso/Não Perturbe.** Não foi configurado um serviço de push FCM. As limitações também aparecem na interface de ativação. Referências oficiais: [canais Android](https://developer.android.com/reference/android/app/NotificationChannel) e [agendamento de consultas](https://developer.android.com/reference/android/app/job/JobInfo.Builder).

## Ícones

É possível trocar os ícones após o recebimento das referências. A implementação está em `src/map-icons.js`. A configuração opcional `APP_CONFIG.mapIcons` associa uma categoria a um arquivo SVG/PNG/WebP local em `/map-icons/`. As cores continuam representando o andamento. Até as referências chegarem, os desenhos atuais são preservados; calamidades validadas usam um coração próprio na legenda.

## Verificação

`npm test` cobre privacidade de pendentes/rejeitados, permissões de moderação, validação obrigatória, estrelas sem duplicação, notificações, prazo de 48 horas e primeira resposta. Playwright verifica desktop/mobile, painéis, pins aprovados, foto/rascunho, chat e popup regional com fonte isolada. `testDebugUnitTest` verifica datas e fusos no código Android. Os testes de navegador usam uma API e banco em memória, sem publicar amostras no servidor real.
