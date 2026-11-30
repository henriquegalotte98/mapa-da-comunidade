# Distribuição Android

O APK atual pode ser baixado no [site do projeto](https://mapa-da-comunidade.vercel.app/downloads/mapa-da-comunidade.apk).

Os binários são gerados por `npm run android:build` e não entram no histórico Git. Os workflows guardam o APK como artefato e publicam versões marcadas com tags `v*` em Releases. Trata-se de uma assinatura debug para avaliação; builds de CI usam uma chave própria do ambiente e podem exigir desinstalar uma versão com outra assinatura.
