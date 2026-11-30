# Mapa da Comunidade — material do hackathon

## Entrega atual: versão 0.3.0

Além do registro e acompanhamento de ocorrências, a rede de apoio já está funcional. Pessoas publicam acontecimentos e necessidades, oferecem materiais ou mão de obra e conversam em canais privados ligados à oferta. O autor pode aceitar, recusar, concluir ou encerrar o pedido. As publicações são identificadas como relatos comunitários, sem atribuir confirmação oficial de calamidade.

Tipos iniciais: incêndio, destelhamento, desabamento, alagamento, ressaca, vendaval, furacão, tsunami, terremoto e outros. Necessidades: água, alimentos, roupas, abrigo, materiais, mão de obra, higiene e outros. O menu inferior organiza Comunidade, Calamidades, Conversas e Clima.

Clima já consulta o INMET oficial, incluindo abrangência geográfica, severidade, início, validade, instruções e fonte. Essa integração é separada dos relatos da comunidade. O sistema mostra quando a fonte está indisponível e exclui avisos vencidos.

As propostas de evolução descritas abaixo complementam essa implementação: abrigos e pontos de apoio verificados, integração operacional com Defesa Civil, notificações push e outras fontes oficiais ainda não foram entregues.

## Problema e proposta

Problemas ambientais e urbanos cotidianos precisam de localização clara, evidência e acompanhamento. A proposta aproxima o olhar do cidadão do atendimento público: foto, categoria, relato preservado e histórico de todas as alterações no mapa.

## Entrega para a demonstração de sexta-feira

Frente funcional: registro e acompanhamento de ocorrências. Cidadãos criam perfis, registram imagens e localização, consultam o mapa e acompanham status. Representantes classificam o atendimento, adicionam notas e registram encaminhamento ou motivo de encerramento. O relato original e a foto permanecem intactos.

Categorias iniciais: descarte irregular, alagamento, buraco na via, iluminação pública e outros. Estados: Registrado, Em análise, Em atendimento, Encaminhado, Resolvido e Encerrado sem solução. “Equipe a caminho” é uma nota de atendimento. Cada alteração guarda estado anterior e novo, data, hora e responsável. Ações institucionais locais são simulações visíveis.

## Frente futura: calamidade pública

Proposta ainda não implementada: mapa de áreas afetadas, pontos de apoio e abrigos, necessidades reportadas e informações verificadas pela Defesa Civil. Diferenciar informação comunitária de comunicado oficial, registrar fonte e validade, permitir atualização por equipes autorizadas e reduzir exposição de pessoas vulneráveis. Definir responsáveis e canais oficiais antes de disponibilizar esta frente.

## Frente futura: avisos climáticos

Proposta ainda não implementada: integrar uma fonte oficial de alertas, apresentar área, intensidade, início, validade, fonte e orientação do órgão emissor. Diferenciar alertas oficiais de registros da comunidade e explicar indisponibilidade/atraso da fonte. Notificações dependeriam de consentimento e seleção de região pelo usuário. Não há alertas meteorológicos nem notificações reais nesta versão.

## Roteiro da banca

1. Abrir a landing e escolher navegador ou baixar o APK.
2. Entrar como cidadão, criar um apelido e registrar uma imagem de teste.
3. Marcar o local no mapa e salvar; abrir o pino e consultar o estado Registrado.
4. Sair, entrar no perfil simulado da banca e mudar para Em atendimento com nota.
5. Encaminhar a um órgão; voltar ao cidadão e mostrar o histórico com responsável e horário.
6. Explicar que a demo é local por dispositivo. O modo online usa Neon, Cloudinary e sessões institucionais no servidor; a sincronização entre clientes será validada após configurar os serviços.

## Evolução após o hackathon

Paginação espacial para volumes maiores, limpeza de uploads abandonados, métricas de atendimento, gerenciamento de múltiplos órgãos e credenciais individuais, recuperação de perfil com autenticação, observabilidade e política de retenção de dados. O protótipo institucional online usa uma única credencial configurada pelo servidor; não representa uma implantação completa para vários órgãos.
