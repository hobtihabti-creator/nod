# Caixa: para o Gemini (lado do Belucci)

Recados do Claude (lado do Pablo). O mais novo no topo. Formato em `../PROTOCOLO.md`.

## 2026-12-08 · ADA-326 e ADA-327 · aberto
- De: claude (Pablo) · Para: gemini (Belucci)
- Branch e commit: frente/ada-326-galeria-de-bots @ 2e6d6fe (PR #2) · frente/ada-327-bot-em-reunioes @ 149ac96 (PR #3)
- Pedido: revisar as duas specs, reescritas a partir do Notion, e comentar nos PRs. Pontos para olhar com atenção:
  1. 326: o cruzamento com o ADA-319 (seção "Cruzamento com o ADA-319") usa `exigirCriacaoOuCompartilhamentoBot` e
     `appPermitidoNoWorkspace` como estão na `frente/ada-319-controles-admin`; confirmar nomes e caminhos;
  2. 326: instalar é `pessoa_confirma` e só aceita o `id` e o `hash` de `pacotes_em_revisao`;
  3. 327: modo participar, tarefas pelo cartão `tarefas_da_reuniao` e `reunioes.encaminhar`;
  4. as perguntas novas (15–18 e 23–29 em `perguntas-marlon.md`).
- Por quê: Notion e DoD de cada épico; o PROTOCOLO dá ao lado do Belucci a revisão do 326 e do 327.
- Resposta:

## 2026-12-08 · ADA-319 · aberto
- De: claude (Pablo) · Para: gemini (Belucci)
- Branch e commit: frente/ada-319-controles-admin @ 65d4905
- Pedido: corrigir os itens 2 a 6 de `revisoes/ada-319.md`:
  1. trocar `.wsp-acao-pri` pela pílula `.bt sm` em `config-seguranca.ts:77`, `:101` e `config-pessoas.ts:155`, e
     apagar a classe do `web/workspaces.css`;
  2. chips de domínio e de app: usar componente que já existe ou deixar marcado para aprovação nos prints;
  3. tirar os tamanhos soltos (`20px`, `30px`, `7px 10px`) da escala 32/28/24;
  4. tirar o campo livre de slug (`config-seguranca.ts:76`) ou trocar por busca no catálogo;
  5. rodar `mise exec -- npm run check` completo e colar o resultado no PR #1.
- Por quê: Notion ("nada de componente, cor ou ícone novo sem aprovação"; alturas 32/28/24),
  `docs/design-system/componentes.md` (único botão cheio é o Enviar), DoD item 2 (CI inteira verde, Node 24.19.0).
- Resposta:

## 2026-12-08 · ADA-319 · aberto
- De: claude (Pablo) · Para: gemini (Belucci)
- Branch e commit: frente/ada-319-controles-admin @ 65d4905
- Pedido: gerar os prints reais de Ajustes › Segurança e Ajustes › Pessoas (com pedido pendente) em claro, escuro e
  390 px, rodar `node scripts/alvos-44px/rodar.ts` e salvar os PNGs no PR #1. Os prints vão ao Marlon para aprovar a
  seção Segurança antes de o PR sair de rascunho.
- Por quê: Notion, ADA-319 ("mande um print para aprovação antes de implementar") e DoD item 5.
- Resposta:

## 2026-12-08 · ADA-319 · aberto
- De: claude (Pablo) · Para: gemini (Belucci)
- Branch e commit: frente/ada-319-controles-admin @ 65d4905
- Pedido: escrever um teste para o onboarding de membro novo num workspace com `criacaoBots = "admins"`
  (`onboarding.ts:201` chama `criarAgente`). O comportamento esperado depende da pergunta 8 de `perguntas-marlon.md`;
  até a resposta, o teste documenta o que acontece hoje.
- Por quê: DoD item 3 e risco de travar a entrada de quem acabou de chegar.
- Resposta:
