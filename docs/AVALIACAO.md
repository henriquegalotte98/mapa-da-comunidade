# Roteiro para examinadores

**Projeto:** Mapa da Comunidade · **Entrega:** 0.4.0 · **Plataformas:** web e Android.

O objetivo é demonstrar um ciclo completo: registrar, moderar, tornar visível, acompanhar a resposta e mobilizar ajuda. O protótipo está acessível na [web](https://mapa-da-comunidade.vercel.app/app.html) e por [APK](https://mapa-da-comunidade.vercel.app/downloads/mapa-da-comunidade.apk).

## Preparação

Para não criar ocorrências artificiais no ambiente público, prefira a demonstração local: `npm ci`, `apiBase: ''` em `public/config.js` e `npm run dev`. Os perfis e dados ficam no navegador. Os dados das capturas do README são exemplos isolados, não registros públicos.

Para demonstrar o ambiente conectado entre aparelhos, combine previamente com a equipe as credenciais de moderador e use somente um relato autorizado. A senha administrativa não está publicada. Não conceda acesso ao banco aos avaliadores para uma demonstração comum.

## Sequência sugerida · 8 a 12 minutos

| Etapa | Ação | Resultado observável |
| --- | --- | --- |
| 1. Cidadão | Registrar uma ocorrência com foto e posição. | O autor recebe um protocolo e vê o envio pendente. O pin público ainda não aparece. |
| 2. Moderador | Abrir **Moderar envios**, classificar e aprovar com parecer. | O registro entra no mapa; o prazo padrão de 48 horas começa. |
| 3. Vizinho | Abrir o pin aprovado e dar estrela. | A pessoa passa a acompanhar as atualizações. |
| 4. Andamento | Moderador altera o status. | Cor do pin, barra e histórico mudam; autor e seguidor recebem atualização. |
| 5. Resposta | Registrar a primeira resposta efetiva do órgão. | Conteúdo e horário ficam visíveis; a resposta é identificada como dentro ou fora do prazo. |
| 6. Calamidade | Autor informa acontecimento e necessidades. | O pedido fica pendente, sem receber novas ofertas. |
| 7. Validação | Moderador registra verificação presencial ou por videochamada. | Após aprovação, a ajuda aparece no mapa e aceita ofertas. A aplicação registra a declaração; não executa a visita/chamada. |
| 8. Solidariedade | Outro perfil oferece material ou trabalho e envia mensagem. | Abre uma conversa privada entre as duas pessoas. |
| 9. Consulta | Abrir **Painel de status**, filtrar autoria, estrelas e andamento. | Protocolo, aprovação, etapas e prazo aparecem organizados. |
| 10. Continuidade | Iniciar rascunho com foto e simular perda de conexão. | O formulário é preservado. O envio pendente é retomado quando a conexão e o perfil retornam. |

## Evidências para consultar

- [Código da API](../server/app.js) e [moderação](../server/moderation.js).
- [Testes de controle de acesso e prazo](../tests/moderation.test.js).
- [Fluxo de interface](../tests/browser/moderation.spec.js) e [popup regional](../tests/browser/alerts.spec.js).
- [Execuções reais do GitHub Actions](https://github.com/henriquegalotte98/mapa-da-comunidade/actions), com logs e artefatos próprios.
- [Arquitetura](ARQUITETURA.md), [qualidade](QUALIDADE.md) e [limites dos alertas](MODERACAO.md).

## O que não deve ser interpretado como entregue

Não há integração formal com protocolo de prefeitura, comprovação automática da visita, chamada de vídeo integrada, atendimento emergencial ou garantia de resolução em 48 horas. Os alertas não são Cell Broadcast da Defesa Civil. O APK usa assinatura debug de avaliação. O estado atual e os próximos passos estão separados no [histórico](../CHANGELOG.md) e na documentação técnica.
