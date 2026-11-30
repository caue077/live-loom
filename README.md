# Live Loom local

Aplicativo local para acompanhar lives e criar cortes. A versão em uso é iniciada com `npm run legacy` e acessada em http://localhost:3000. Requer Node.js, Python, FFmpeg e FFprobe no PATH. Instale os extratores com `python -m pip install --target vendor -r requirements.txt`. A migração para Next.js/TypeScript/Tailwind está em andamento e ainda não está validada como substituta da versão local.

## Captura e cortes automáticos

Informe uma live pública da Kick, Twitch ou YouTube, escolha duração, proporção e legenda, e clique em **Assistir live**. Os segmentos são analisados em janelas consecutivas no tamanho escolhido. O Gemini decide se há um momento interessante e, quando há, o aplicativo renderiza o clipe e o mostra à direita e em **Meus cortes**. A análise envia áudio e vídeo ao Google e pode gerar cobrança. O atraso depende da duração escolhida, da conexão e do tempo de processamento; se a IA falhar três vezes, a análise é pausada e a tela avisa.

Os cortes automáticos recebem uma faixa vermelha com título e chamada. Em 9:16, se a IA identificar uma webcam separada, a câmera aparece em cima e o conteúdo principal embaixo; caso contrário, o vídeo é enquadrado no centro. Legendas são produzidas apenas quando a IA retorna palavras com tempo; sua transcrição e sincronização podem conter erros. Revise os clipes antes de publicá-los. As opções de cena além de Automático/Vídeo inteiro e algumas opções visuais ainda não têm efeito completo.

A proporção 16:9 gera 1280×720; 9:16 gera 720×1280. Para preencher o quadro, o editor usa recorte central quando necessário. **Clipar agora** cria um corte manual; a duração pode ser menor se ainda não houver vídeo suficiente. A prévia sem som atualiza por quadros; o botão de som abre o player incorporado da plataforma.

Os segmentos e clipes ficam em `data/sessions` e `data/clips`; não há limpeza automática nem recuperação de uma captura ativa após reiniciar o servidor. A lista de clipes visitada no navegador usa armazenamento local. Transmissões privadas, offline ou com restrições podem não estar disponíveis. Use apenas conteúdo para o qual tenha permissão.

## Gemini

Copie `.env.example` para `.env.local` e configure `GEMINI_API_KEY` sem compartilhá-la. O modelo padrão é `gemini-3.1-flash-lite`; `GEMINI_MODEL` permite escolher outro modelo compatível. A chave é lida apenas no servidor. A captura, o Gemini e o editor automático foram testados juntos com uma live pública do YouTube: o clipe resultante tinha 30 segundos, vídeo 720×1280, áudio, faixa de título e legenda.

## Rede

A captura usa yt-dlp e um proxy local com DNS público (Cloudflare e Google), sem alterar as configurações do Windows. Consultas DNS de captura são enviadas aos respectivos provedores. O vídeo continua usando HTTPS. O resolvedor suporta fontes com áudio e vídeo juntos ou em faixas separadas, mas sua compatibilidade pode mudar conforme as plataformas.
