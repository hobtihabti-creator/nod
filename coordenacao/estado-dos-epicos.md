# Estado dos épicos

Atualizado em 2026-12-15 · `marlonwlv/nod:main` em `34ecb3ee`.
Cada lado atualiza só as linhas do próprio épico. A revisão detalhada está em `revisoes/`.

| Épico | Branch | Head | Dono | Fase | Próximo passo |
|---|---|---|---|---|---|
| ADA-319 · Controles do admin | `frente/ada-319-controles-admin` | `91a1231d` | Belucci | Sincronizado com `upstream/main` @ `34ecb3ee` (`rc.19`), migração renumerada para `0207_workspace_seguranca.sql`, correções da revisão final (`403` criar bot + `390 px` mobile), vídeo demo gravado (`86.40 s`, `docs/evidencias/ada-319/ada-319-demo.mp4`) e validado no Node 24.19.0 + Postgres 18 | Conferir `96ebcc22`/`bf2f030f`/`91a1231d` no PR #1, rodar `npm run check` completo em Linux/macOS, enviar prints da Segurança + vídeo + perguntas ao Marlon e aguardar aprovação antes do PR oficial |
| ADA-326 · Galeria de bots, times e skills | `frente/ada-326-galeria-de-bots` | `2e6d6fe` | Pablo | Spec alinhada ao Notion; revisão de cruzamento comentada no PR #2 | Ajustar nomes citados no cruzamento (`exigirAppPermitido`), mandar ao Marlon o rascunho da galeria/revisão e perguntas 12–18; codar depois do ADA-319 na `main` |
| ADA-327 · Bot em reuniões | `frente/ada-327-bot-em-reunioes` | `149ac96` | Pablo | Spec alinhada ao Notion; revisão de cruzamento comentada no PR #3 | Mandar ao Marlon a proposta do Recall.ai, os prints do cartão/aviso e perguntas 19–29 |
| ADA-318 · Bot do time no Slack | nenhuma | — | ninguém | Parado | Esperar o Marlon dizer o que ainda está aberto (`revisoes/ada-318.md`) |

## O que vale para os três

Definição de Pronto do Notion, igual para todo épico:

1. PR no `marlonwlv/nod` contra a `main`, com commits assinados (DCO) e descrição ligando ao épico.
2. CI inteira verde, sem desligar nem pular teste.
3. Testes novos para cada item da DoD específica.
4. Tudo que a tela faz também funciona pela conversa com o bot.
5. Telas conferidas contra o design system, em claro, escuro e 390 px, com prints no PR.
6. Vídeo de até 2 min mostrando o fluxo funcionando.
7. Revisão aprovada pelo Marlon e merge na `main`. Entregue = mergeado.

Design system: cores só da base `#1c1c1c` por opacidade, azul só para o que é novo, SF Pro nos 7 tamanhos, alturas
32/28/24, raios e sombras do DS, claro e escuro, 390 px. **Nada de componente, cor ou ícone novo sem aprovação.**

## Onde os épicos se cruzam

| Ponto | Quem implementa | Regra |
|---|---|---|
| Criar e compartilhar bot | 319 cria a trava; 326 cria caminhos novos (importar, exportar, instalar da galeria) | Todo caminho novo do 326 que cria ou compartilha bot chama `exigirCriacaoOuCompartilhamentoBot` |
| Apps permitidos | 319 cria a lista; 326 instala pacotes que pedem apps | Pacote que pede app fora da lista é recusado com o motivo, na revisão antes de instalar |
| Mensagens proativas | 319 cria o interruptor; 327 manda resumo depois da reunião | Pergunta ao Marlon: o resumo pedido conta como proativa? (`perguntas-marlon.md`) |
| Recall.ai como app | 327 | Pergunta ao Marlon: entra na lista de apps permitidos do 319? |
| Numeração | todos | Migração e ADR novos pegam o próximo número livre **na hora do merge** com o upstream, não antes |

## Ordem sugerida dos PRs para o Marlon

1. ADA-319 (pronto primeiro; os outros dois dependem da trava dele).
2. ADA-326 e ADA-327, cada um já em cima da `main` com o 319 mergeado.
