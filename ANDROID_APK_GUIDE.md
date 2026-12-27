# Como gerar o APK Android do Arremesso -W

Este projeto já está pronto para gerar um arquivo `.apk` Android de duas formas simples:

---

## Opção 1 — Gerar o `.apk` automaticamente no GitHub (sem instalar Android Studio)

1. Exporte/envie este projeto para um repositório no **GitHub**.
2. No GitHub, abra a aba **Actions** e selecione o workflow **Build Android APK**.
3. Clique em **Run workflow**.
   - Se quiser jogar **multiplayer online** pelo APK, informe a URL publicada do jogo no campo `backend_url` (ex.: `https://seu-app.run.app`).
   - Se deixar em branco, o modo offline/bot, treino, loja local e Firebase continuam funcionando normalmente.
4. Quando terminar (~3 minutos), baixe o arquivo **`Arremesso-W-android-debug-apk`** na seção **Artifacts** e instale o `app-debug.apk` no seu celular Android.

---

## Opção 2 — Gerar o `.apk` via PWABuilder (mais rápido com servidor online)

O jogo já possui Web App Manifest (`manifest.webmanifest`), Service Worker (`sw.js`) e ícones Android (`192x192`, `512x512` e `maskable`).

1. Publique o app no AI Studio para obter uma URL HTTPS pública.
2. Acesse **[pwabuilder.com](https://www.pwabuilder.com/)**, cole a URL publicada e clique em **Start**.
3. Clique em **Package For Stores → Android** para baixar o `.apk` ou `.aab` pronto para instalar ou enviar para a Google Play Store.

---

## Opção 3 — Compilar localmente no Android Studio

```bash
npm install
VITE_BACKEND_URL=https://seu-app.run.app npm run build
npm install --no-save @capacitor/core@7 @capacitor/cli@7 @capacitor/android@7
npx cap add android
npx cap sync android
npx cap open android
```

No Android Studio, vá em **Build → Build Bundle(s) / APK(s) → Build APK(s)**.
