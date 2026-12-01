# Estado do projeto

## Supabase — 1 de dezembro de 2026

- Login Google configurado no Supabase e retorno local autorizado; o Google OAuth está em modo de testes com uma conta testadora. A publicação está indisponível no Google Cloud até concluir o branding, incluindo endereço público e política de privacidade. O teste de login completo ainda depende de o usuário concluir a escolha e o consentimento da conta no Google. A versão legacy e as rotas locais ainda não foram preparadas para produção multiusuário.

- Adicionado botão de acesso Google e fluxo OAuth PKCE no cliente local. O provedor Google está desativado no Supabase e ainda precisa das credenciais OAuth e URLs de redirecionamento configuradas; o fluxo real não foi testado. Verificada a sintaxe de `cloud.js`.

- A análise de momentos agora solicita descrição e hashtags junto ao título, na mesma requisição ao Gemini. Na página de cortes, os campos podem ser editados, salvos localmente e copiados; o backup manual também inclui os novos dados. Clipes antigos aceitam campos vazios. Verificados `node --check` nos arquivos JavaScript alterados e testes existentes da seleção de momentos; a geração e a cópia ainda não foram testadas em uma live real.

- Revisão da seleção: momentos que não cabem integralmente na duração escolhida são rejeitados, amostras curtas não avançam a análise e durações de arquivos temporários não ficam acumuladas no cache. Passaram os testes automatizados de contexto, limites e duplicatas em `test/moment-selection.test.cjs` e a verificação de sintaxe dos arquivos alterados. A qualidade em uma transmissão real ainda precisa ser avaliada.

- Detecção de momentos: as análises passaram a incluir até 15 segundos de contexto compartilhado e o recorte considera a posição indicada pelo Gemini; detecções repetidas com sobreposição significativa são ignoradas. O prompt agora pede sinais combinados e rejeita trechos sem desfecho ou eventos inventados. A seleção foi verificada com testes locais de posicionamento, limites e duplicatas; ainda falta validar a qualidade em lives reais.
- As demais ideias de funcionalidades foram registradas em `FILA.md` para sessões futuras.

- Corrigido o carregamento da imagem da apresentação após reiniciar o servidor local com a lista de arquivos atualizada. Verificados HTTP 200 e visualização da imagem no navegador.

- A página de apresentação recebeu a imagem enviada como fundo translúcido, com versão WebP otimizada. Validado o arquivo servido pelo servidor local de teste; não foi feita conferência visual em uma sessão sem login.

- Removido o atalho lateral de backup e adicionada a opção Sair da conta; o backup permanece acessível em Configurações. Verificada a sintaxe dos arquivos JavaScript; a saída com uma conta real ainda não foi testada.

- O modelo de confirmação em português foi preparado em `supabase/confirm-signup.html`, mas ainda não foi aplicado: o painel do Supabase exige SMTP próprio para editar o modelo no plano atual. O link de confirmação usa a variável `{{ .ConfirmationURL }}`.

- Criar conta abre agora um formulário separado com nome, e-mail, senha e confirmação. Verificados a navegação e os campos no navegador e a sintaxe de `cloud.js`; o cadastro real ainda não foi testado.

- Visitantes sem sessão agora veem uma página de apresentação, com acesso ao formulário de login e cadastro. Verificados a renderização da página e o botão de acesso no navegador; autenticação real continua pendente de teste.

- A entrada e o cadastro foram movidos para uma página inicial exibida sem sessão; o backup manual fica em Backup e conta. A sessão é guardada na aba até expirar. Verificada a tela sem sessão no navegador; login real e renovação automática de sessão não foram verificados/implementados.

- Criado o projeto dedicado `live-loom` no Supabase. O esquema em `supabase/schema.sql` foi aplicado; a consulta ao catálogo confirmou RLS habilitado em `profiles`, `media_items` e `activity_events`.
- Foi criado um bucket privado para mídias com política por usuário. Ainda falta validar acesso com duas contas reais.
- A versão local agora apresenta cadastro/login e envio e recuperação manuais de vídeos e cortes na página Configurações. Os dados existentes não são migrados automaticamente; a sessão de conta permanece apenas na memória da página. O backup informa falhas, inclusive quando o arquivo excede os limites do projeto.
- Verificados `node --check` nos três arquivos JavaScript alterados, `npm run typecheck` e a renderização local da tela de conta. Cadastro, confirmação por e-mail, envio e recuperação ainda não foram testados com uma conta real; isolamento entre duas contas também permanece pendente.
- O isolamento da captura e das rotas `/media/` continua pendente. O servidor deve permanecer local e não deve ser disponibilizado como serviço multiusuário antes de proteger essas rotas. Os arquivos recuperados são acrescentados aos dados do navegador atual, que não é isolado por conta.

Atualizado em 30 de novembro de 2026.

- O painel inicial, a navegação lateral, a biblioteca e o estúdio ao vivo estão implementados na aplicação local.
- A captura usa links públicos da Kick, Twitch e YouTube. O suporte depende da disponibilidade e das restrições de cada plataforma.
- A seleção automática usa Gemini. Em indisponibilidade temporária, o cliente pode tentar um modelo alternativo. A transcrição usa o modelo Gemini dedicado com tempos por palavra.
- Em teste anterior com a live da Kick, um clipe automático em 9:16 foi gerado com legendas. A precisão das legendas pode variar com a qualidade e a sobreposição das vozes.
- O editor oferece opções de cena e aparência, mas algumas ainda não alteram completamente o resultado. Confira a implementação antes de considerá-las concluídas.
- A implementação Next.js ainda requer validação funcional antes de substituir o servidor local.
- Os dados de captura ficam no computador e uma sessão ativa não é recuperada automaticamente após reiniciar o servidor.
