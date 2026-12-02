# Landing page da Codezilla

Página pública em `/`, com acesso à aplicação em `/app.html` e ao APK configurado por `APP_CONFIG.apkUrl`. A equipe foi identificada pelo proprietário como **Codezilla**. Nomes, fotos de integrantes, classificação e prêmios não foram inventados.

## Materiais fornecidos pelo usuário

Origem: [Hackathon Jovem Programador](https://www.jovemprogramador.com.br/hackathon), consultado em 02/12/2026. A página oficial identifica a edição 2026, o período de 28/11 a 05/12 e a realização pelo Senac Santa Catarina e SEPROSC.

| Arquivo local | URL de origem |
| --- | --- |
| `public/media/hackathon-2026.webp` | `https://www.jovemprogramador.com.br/_banners/fbc3949ec5034270a63ea42a.webp` |
| `public/media/hackathon-logo.webp` | `https://www.jovemprogramador.com.br/_hackathon/f5602dc6c6cf5b84347798d0.webp` |
| `public/media/hackathon-background.jpg` | `https://www.jovemprogramador.com.br/assets/hackathon/fundo25.jpg` |
| `public/media/senac.jpg` | `https://www.jovemprogramador.com.br/_patrocinadores/6732630aa1f81.jpg` |
| `public/media/seprosc.png` | `https://www.jovemprogramador.com.br/_patrocinadores/6075975aa924e.png` |

As marcas e imagens do evento pertencem aos seus respectivos titulares. Foram utilizadas para contextualizar a participação da equipe, conforme solicitação do proprietário, com crédito e link para a fonte. Não se declara patrocínio direto ou vínculo institucional do aplicativo. O banner do evento não representa uma fotografia dos integrantes da Codezilla.

O [perfil oficial no Instagram](https://www.instagram.com/programa_jovemprogramador/) está vinculado na página. Não foi possível consultar seu conteúdo pela ferramenta de navegação; nenhuma imagem de postagem foi inventada ou atribuída ao perfil.

As capturas de interface usam dados fictícios dos testes já versionados em `docs/assets`, com legenda na própria página. O brasão `public/media/codezilla-brasao.jpeg` foi fornecido pelo proprietário como identidade do grupo e é utilizado sem alteração da arte no destaque principal, cabeçalho, rodapé e metadados de compartilhamento. A paleta ciano, grafite e prata acompanha o brasão. O antigo `codezilla.svg` é um símbolo tipográfico anterior, sem uso na página atual.

## Implementação e manutenção

### Brasão transparente e movimento

`public/media/codezilla-brasao-transparente.png` é a versão com alpha real, aplicada no destaque, cabeçalho, rodapé, favicon e imagem de compartilhamento. O JPEG original foi preservado. A extração foi feita com a ferramenta integrada de edição de imagens (`image_gen`, fundo transparente); a arte foi conferida visualmente e os pixels de fundo/miolo foram verificados no navegador.

Prompt utilizado:

> Use case: background-extraction. Edit target: supplied Codezilla shield crest. Remove ONLY the off-white background outside the external black/cyan shield silhouette, replacing it with true alpha transparency. Preserve the original full shield, dragon, all metallic white/silver internal parts, cyan colors, black internal fill, USB cord, exact lettering CODEZILLA and </> symbols, composition and proportions. Do not redraw, redesign or add anything. Keep clean sharp outer edges and the complete crest, no clipping. Return transparent PNG suitable for a dark website. No checkerboard painted into the image; actual transparent alpha.

`src/crest.css` controla a respiração de 5,5 segundos e o reflexo diagonal de 7 segundos, recortado pelo alpha do próprio PNG. O brasão aparece como um patch, sem borda, fundo ou sombra retangular de card. Um elemento independente dá uma volta completa no eixo vertical a cada 20 segundos, com pausa frontal de 13 segundos para preservar a leitura; a respiração e o reflexo continuam no elemento interno. O reflexo não captura cliques. Com `prefers-reduced-motion: reduce`, todas as animações param, o brasão permanece frontal e o reflexo fica oculto.

### Integrantes

Os cinco links de LinkedIn foram enviados pelo proprietário. Os nomes de apresentação seguem os identificadores desses links; Alexandre permanece sem sobrenome, pois ele não foi informado. Nenhuma função, formação ou biografia foi atribuída aos membros.

As consultas aos perfis públicos não disponibilizaram fotos: a ferramenta de navegação não conseguiu abrir as páginas e a consulta em navegador sofreu redirecionamentos. Resultados de busca de homônimos não foram usados. Os cartões exibem iniciais, sem retratos inventados ou imagens de terceiros. As fotos podem ser incluídas quando os arquivos forem fornecidos.

O cadastro fica em `src/team.js`: cada integrante possui `name`, `linkedin`, `initials` e `photo`. Para adicionar uma foto, coloque o arquivo autorizado em `public/media/team/` e informe o caminho `/media/team/arquivo.jpg` em `photo`. A imagem ocupa o avatar, com iniciais como fallback se ela falhar. Acrescente o sexto membro ao mesmo cadastro quando seus dados forem enviados; ele ainda não aparece como uma pessoa sem identificação na página pública.

- `index.html`: conteúdo, metadados, links, créditos e acessibilidade básica.
- `src/landing.css`: estrutura responsiva e redução de movimento.
- `src/brand.css`: identidade da Codezilla, brasão, paleta e ajustes de legibilidade.
- `src/crest.css`: transparência, brilho e movimento do brasão, incluindo movimento reduzido.
- `src/landing.js`: ícones vetoriais, endereço do APK e navegação móvel por teclado/toque.
- `src/team.js` e `src/team.css`: integrantes, links de LinkedIn e cartões responsivos.
- `public/media`: materiais do evento e capturas demonstrativas.

A landing usa a hospedagem Vercel já existente do projeto. Esta entrega não altera regras de negócio, contas, banco, aparência da aplicação interna ou o APK distribuído. A publicação e a atualização do repositório são verificadas separadamente.
