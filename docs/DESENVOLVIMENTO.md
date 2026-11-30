# Desenvolvimento e configuração

## Demonstração isolada

Instale Node.js 24, execute `npm ci`, ajuste `apiBase: ''` em `public/config.js` e execute `npm run dev`. Abra `/app.html`. O banner identifica o modo local. Os acessos de cidadão e banca permitem demonstrar fluxos sem criar registros no ambiente público.

## API própria

1. Copie `.env.example` para `.env` e preencha sua conexão PostgreSQL e seu Cloudinary.
2. Cadastre um preset **assinado** com JPG/PNG/WebP. `scripts/setup-cloudinary.js` pode preparar o preset usando suas variáveis.
3. Execute `npm run db:migrate` e `npm run dev:api`.
4. Configure `apiBase: '/api'` em `public/config.js`; o Vite encaminha esse caminho para a API local na porta 3001.
5. Para o representante, gere o hash com `node scripts/hash-password.js`, configure `INSTITUTION_PASSWORD_HASH`, identificação e `INSTITUTION_ENABLED=true`.

As variáveis completas estão em [`.env.example`](../.env.example). Nunca use prefixo `VITE_` para segredos. Configure apenas origens exatas permitidas no CORS. A aplicação original usa Neon/Cloudinary/Vercel, mas as credenciais do ambiente principal não são distribuídas.

## Testes

```bash
npm test
npx playwright install chromium
```

Linux/macOS: `PW_CHANNEL=chromium npm run test:e2e`.

PowerShell: `$env:PW_CHANNEL='chromium'` e depois `npm.cmd run test:e2e`.

Os testes usam uma API local e PostgreSQL em memória, sem `.env` de produção. A imagem em `tests/fixtures/` é fictícia. Relatórios e capturas geradas ficam fora do Git.

## Android

Instale JDK 21, SDK Android 35 e configure `ANDROID_HOME`. Execute `npm run android:build`. A saída é `artifacts/mapa-da-comunidade-debug.apk`. Instale no aparelho de teste com `adb install -r` e esse caminho.

O comando sincroniza o Capacitor, configura a entrada nativa e evita embutir APKs anteriores dentro do próximo. Após alterar a URL de API, gere outro APK. `android/gradlew` e o wrapper estão versionados; dependências e SDK não são incluídos.

O APK tem assinatura debug. Um build de outro computador/CI usa outra chave e pode não atualizar por cima do APK anterior. Não publique uma chave privada no Git para contornar isso. Para distribuição definitiva, configure uma assinatura de release fora do repositório.

## Publicação

A web está configurada para Vercel por `vercel.json`. Configure as variáveis de servidor no seu projeto Vercel e faça o vínculo local. `npm run build` gera `dist/`. O repositório não depende do identificador privado do projeto Vercel principal.

O GitHub Actions valida cada push em `main` e pull request. Tags `v*` geram APK e pacote web para Releases; não fazem migração do banco nem deploy de produção automaticamente. Uma versão distribuída deve informar as limitações da assinatura debug e do protótipo.

## Scripts operacionais anteriores

Alguns scripts em `scripts/verify-*`, migração de dados e testes de aparelho foram usados nas entregas originais e dependem de `.tools` privado, conexão a serviços reais ou ADB. Eles não são pré-requisitos para executar as suites isoladas. Leia o cabeçalho antes de executar; não rode ferramentas que criem dados no ambiente público durante uma avaliação.
