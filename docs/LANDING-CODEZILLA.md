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

- `index.html`: conteúdo, metadados, links, créditos e acessibilidade básica.
- `src/landing.css`: estrutura responsiva e redução de movimento.
- `src/brand.css`: identidade da Codezilla, brasão, paleta e ajustes de legibilidade.
- `src/landing.js`: ícones vetoriais, endereço do APK e navegação móvel por teclado/toque.
- `public/media`: materiais do evento e capturas demonstrativas.

A landing usa a hospedagem Vercel já existente do projeto. Esta entrega não altera regras de negócio, contas, banco, aparência da aplicação interna ou o APK distribuído. A publicação e a atualização do repositório são verificadas separadamente.
