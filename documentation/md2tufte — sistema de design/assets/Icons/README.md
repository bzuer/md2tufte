# Icons

Conjunto de ícones do site, arte de autor em `public/static/icons/`: "bccc" em sem-serifa branca sobre #112211, cantos arredondados. O pipeline não os lista em lugar nenhum: `src/lib/assets.js` lê o diretório e os cabeçalhos PNG/ICO, e `<head>`, `/site.webmanifest`, `/favicon.ico` e `scripts/verify.js` consomem esse conjunto.

- `favicon.ico` — 16, 32 e 48px; também servido em `/favicon.ico`.
- `favicon-16x16.png`, `favicon-32x32.png` — aba do navegador.
- `apple-touch-icon.png` — 180px, iOS.
- `android-chrome-192x192.png`, `android-chrome-512x512.png` — manifesto de instalação.

Acrescentar um arquivo com esses nomes é a mudança inteira. Nem a tipografia nem a cor seguem o sistema (Diagnóstico B11).
