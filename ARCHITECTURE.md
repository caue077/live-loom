# Arquitetura do Live Loom

## Aplicação em uso

- `server.js` serve a interface local e expõe as rotas de captura, status e clipes.
- `index.html`, `app.js` e `style.css` formam a interface em uso.
- `lib/dns-proxy.cjs`, `lib/live-input.cjs` e `scripts/resolve_live.py` cuidam da resolução e acesso às transmissões. O resolvedor usa yt-dlp.
- O FFmpeg grava segmentos e renderiza clipes. Os arquivos ficam em `data/sessions` e `data/clips`.
- `lib/live-ai.cjs` acompanha segmentos e coordena a seleção e renderização automática.
- `lib/gemini-request.cjs` acessa o Gemini para analisar vídeo e transcrever áudio. `lib/live-captions.cjs` extrai áudio e prepara as legendas. `lib/clip-editor.cjs` monta a faixa e os filtros de vídeo.
- A lista de vídeos, cortes e preferências usa localStorage e IndexedDB no navegador. Os clipes de live são servidos por `/media/`.
- `cloud.js` adiciona cadastro/login Supabase e backup/restauração manual na tela de configurações. A chave usada ali é publicável; a proteção das tabelas e do bucket depende de RLS. O armazenamento local e as rotas de captura ainda não são isolados por conta.

## Execução

Use `npm run legacy` e acesse `http://localhost:3000`. São necessários Node.js, Python, FFmpeg e FFprobe. Instale os extratores com `python -m pip install --target vendor -r requirements.txt`. Configure a chave Gemini em `.env.local` a partir de `.env.example`.

## Migração

`app/`, `components/` e parte de `lib/` contêm uma implementação Next.js/TypeScript/Tailwind em andamento. Ela ainda não foi validada como substituta da aplicação local.
