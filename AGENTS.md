# Orientações para trabalhar no Live Loom

- Leia este arquivo e consulte ARCHITECTURE.md para localizar os pontos relevantes antes de alterar o projeto.
- A versão local em uso é executada por `npm run legacy`. A migração para Next.js ainda não foi validada como substituta.
- Preserve os fluxos de captura, geração de clipes e dados existentes ao alterar a interface.
- Não inclua credenciais, arquivos `.env.local`, vídeos de usuários ou conteúdo de `data/` nos commits.
- Execute as verificações proporcionais à alteração. Para JavaScript, use `node --check` nos arquivos modificados. Para TypeScript, use `npm run typecheck`.
- Atualize PROGRESS.md quando uma alteração relevante mudar o estado do projeto, registrando o que foi realmente verificado e o que permanece pendente.
