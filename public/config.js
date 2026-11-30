// Configuração pública, compartilhada pela web e pelo APK. Reconstrua o APK após alterar.
window.APP_CONFIG = {
  name: 'Mapa da Comunidade', region: 'Escolha uma região no mapa', center: [-14.235, -51.9253], zoom: 4,
  deviceZoom: 15,
  // Vazio = demonstração local. Ex.: https://seu-projeto.vercel.app/api
  apiBase: 'https://mapa-da-comunidade.vercel.app/api', apkUrl: '/downloads/mapa-da-comunidade.apk'
};
