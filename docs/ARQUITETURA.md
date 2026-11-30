# Arquitetura do Mapa da Comunidade

Uma interface JavaScript atende web e Android. A API aplica autenticação e regras de acesso; a decisão de visibilidade não depende somente dos elementos ocultos na tela.

```mermaid
flowchart LR
  U[Cidadão / moderador] --> W[Web · Vite + Leaflet]
  U --> A[Android · Capacitor]
  W --> API[API Express · Vercel]
  A --> API
  API --> DB[(PostgreSQL · Neon)]
  API --> IMG[Cloudinary · upload assinado]
  API --> MET[INMET · avisos oficiais]
  W --> LOCAL[(IndexedDB · rascunhos/cache)]
  A --> LOCAL
  A --> JOB[JobScheduler · notificações opcionais]
```

## Componentes

| Caminho | Responsabilidade |
| --- | --- |
| `src/app.js` | Acesso, mapa, registro, consulta e andamento. |
| `src/features.js` | Rede de apoio, ofertas, conversas, conta e clima. |
| `src/moderation.js` | Painéis, formulários de validação, prazo e barras de etapas. |
| `src/data.js`, `src/local.js` | Comunicação com a API e rascunhos/cache separados por perfil. |
| `src/demo*.js` | Demonstração local, identificada por banner. |
| `server/auth.js`, `server/accounts.js` | Sessões, scrypt, recuperação e operadores. |
| `server/moderation.js` | Aprovação, seguidores, primeira resposta e prazo. |
| `server/community.js` | Pedidos de ajuda, ofertas, conversas e notificações. |
| `server/weather.js` | Normalização, validade e abrangência geográfica do INMET. |
| `android/.../CommunityAlerts*` | Permissões, canais e consultas periódicas de notificações. |

## Fluxo de visibilidade

```mermaid
stateDiagram-v2
  [*] --> Pendente: cidadão envia
  Pendente --> Aprovado: moderador classifica e aprova
  Pendente --> Rejeitado: moderador registra parecer
  Aprovado --> Mapa: registro ativo
  Mapa --> Acompanhamento: andamento e resposta do órgão
```

Moderação e andamento são campos distintos. Os detalhes de um pendente ou rejeitado são acessíveis somente ao autor e ao representante. Calamidades aprovadas registram método, data e operador da verificação. Novas ofertas dependem de aprovação.

## Dados e consistência

PostgreSQL armazena perfis, sessões, contas, ocorrências, histórico, pareceres, seguidores, calamidades, ofertas, conversas, mensagens e notificações. As migrações são aditivas e transacionais. Atualizações críticas usam transações e bloqueio de linha. Identificadores estáveis evitam duplicatas em reenvios.

Imagens ficam no Cloudinary. A API confirma assinatura, identidade, formato e tamanho antes de aceitar o vínculo. O banco guarda a referência à imagem. O código público não contém chaves de servidor.

## Conectividade e limites

Rascunhos e fotos ficam em IndexedDB; o envio pendente é retomado com app aberto, conexão e perfil corretos. Na web, o service worker guarda o shell, sem colocar a API no cache HTTP. O chat consulta mensagens periodicamente. Os avisos do servidor têm cache curto e validade explícita.

No Android, a consulta em segundo plano depende do JobScheduler, da última posição autorizada e de uma sessão válida. É periódica, não push FCM. As restrições e limites atuais estão em [Moderação e alertas](MODERACAO.md).
