# Galeria de bots e skills (ADA-326)

Spec escrita em 2026-12-06, só de discovery e desenho (nenhuma linha de código de produto). O texto oficial do épico
mora num Notion a que esta spec não teve acesso: dele só se sabe o título, "Galeria de bots/skills", o valor (R$ 450) e
que não há protótipo. Tudo o que vai além disso está marcado como **SUPOSIÇÃO (a confirmar com o texto do Notion)** e
volta nas [perguntas em aberto](#perguntas-em-aberto-ao-marlon).

Verificado em 2026-12-06, sobre a `main` em `63d1278` (ADA-351, #497): nenhuma linha de código, migração, rota, tela ou
branch fala de "galeria" (a busca por `galeria|gallery` só acha `web/lib/midia.ts` e `web/lib/mascote-elemento.ts`, que
são a galeria de mídia do chat e não têm relação); nenhum PR no upstream com "galeria" ou "ADA-326" no título; a única
branch é esta (`frente/ada-326-galeria-de-bots`, criada da `main`).

## O que o épico pede

O que se sabe: uma **galeria de bots e skills**.

O que esta spec supõe:

1. **SUPOSIÇÃO (a confirmar com o texto do Notion):** a galeria é a seção **Bots** do Marketplace, que hoje aparece
   desligada com "Em breve" (`web/react/marketplace/marketplace.tsx:157-158`, ao lado de "Plugins", também "Em breve").
   Ela também aparece como atalho na tela Novo bot ("Começar de um modelo").
2. **SUPOSIÇÃO:** "bot" na galeria é um **modelo de bot pronto**: nome, papel, missão, instruções, forma e cor, as
   rotinas sugeridas e os apps de que ele precisa. "Usar este bot" cria um bot **da pessoa** a partir do modelo; o modelo
   não vira um bot compartilhado, e a cópia não acompanha o modelo depois (salvo a pergunta 7).
3. **SUPOSIÇÃO:** "skill" é um **pacote de instruções reaproveitável** (nome, descrição e o texto que ensina um jeito de
   fazer algo: "Revisar PR no padrão do time", "Escrever no meu tom", "Resumo de reunião em 5 linhas") que a pessoa
   **soma a um bot que já existe**, sem trocar a missão dele. Não é a skill do Claude Code do Mac da pessoa (o "/" do chat,
   `src/contracts/comandos.ts`), que já roda pela ferramenta `Skill` e continua como está.
4. **SUPOSIÇÃO:** nesta entrega a galeria é **curada pelo nod** (os pacotes moram no repositório, autor `nod`), grátis,
   sem loja de terceiros nem cobrança. Publicar bots do próprio workspace e de terceiros fica para depois (pergunta 2).
5. **SUPOSIÇÃO:** instalar **não concede nada** (ADR-164 §4): o bot nasce sem acesso a apps, e os apps do modelo viram o
   pedido de conectar e dar acesso de sempre (`pedir_acesso`); as rotinas do modelo nascem pausadas (pergunta 4).

## O que já existe e pode ser reaproveitado

| Peça | Onde | O que serve para a galeria |
| --- | --- | --- |
| Lugar na tela | `web/react/marketplace/marketplace.tsx:154-161` (nav do Marketplace: Apps, Plugins "Em breve", **Bots "Em breve"**, Avançado; `IconeBots` em `pecas.tsx`) | A seção Bots já está desenhada e desligada: é onde a galeria entra |
| Vitrine de apps | `web/react/marketplace/vitrine.tsx` (`Inicio`, `Conectados`), `src/domain/catalogo-marketplace.ts` (`mesclarCatalogo`, `categoriaEmPortugues`) | Molde de grade, categoria, busca e cartão |
| Formato de pacote | `src/contracts/pacote.ts` (`TIPOS_PACOTE = ["app", "bot", "time"]`, `PerfilBotPacote`, `RotinaPacote`), `src/domain/pacote.ts` (`lerPacote`:283, `lerBot`:247-257, `lerRotinas`:238-245, `NUNCA_VIAJA`:27, `decidirAtualizacao`:398), ADR-164 | O pacote de **bot** já é validado (nome, título, descrição, instruções, até 10 rotinas). Ninguém o instala ainda |
| Instalador de pacote | `src/domain/instalar-app.ts` (recusa bot e time na linha 85: "por enquanto o nod instala pelo chat só apps"), `src/use-cases/instalar-app.ts`, `src/adapters/pacotes/buscador-github.ts`, migração `0194_apps_instalados.sql` (`pacote`, `pacote_hash`, `pacote_repo`) | O caminho de ADA-351: validar, mostrar o card, gravar hash e origem. Bot reaproveita o desenho |
| Modelos de bot prontos | `src/domain/roteiro-onboarding.ts:43-117` (`MODELOS_DE_BOT`: Atendente, Coordenador, Secretário, Revisor, cada um com missão, forma, cor, app, "pode/não pode" e três rotinas com `cron`), `src/contracts/onboarding.ts:38` (`ModeloDeBot`) | **A semente da galeria**: quatro modelos já escritos e testados no onboarding. Viram os quatro primeiros pacotes |
| Criar bot a partir de um modelo | `src/use-cases/onboarding.ts:200-201` (`criarAgente` com o papel, a forma e a cor do modelo), `:235-244` (`criarRotinaDoOnboarding` → `criarRotinaPelaPessoa`) | O mesmo caminho, fora do onboarding |
| Criar bot | `src/use-cases/criar-agente.ts:70` (`criarAgente`), ação `bots.criar` (`src/domain/acoes/bots.ts:23`), `src/domain/criar-bots.ts:24` (`validarBotsNovos`: nome, reservado "Nod", colisão), ADR-050 (bot novo é bot completo), ADR-104 (`criar_bots`) | Validação de nome e o bot completo |
| Duplicar bot | `src/use-cases/duplicar-agente.ts:40` (o que viaja e o que não viaja; rotinas pausadas quando pedido ao Nod) | Regra já decidida de "cópia não herda acesso" |
| Skill como item de time | `src/domain/memoria-de-time.ts:14` (`TipoItemDeMemoria = "memoria" \| "skill" \| "memoria_de_pasta"`), `0174_vm_do_nod_sala_memoria_de_time_passkey.sql:71-85` (`itens_memoria_time`), ADR-172 | Já existe a noção de "skill" proposta pelo bot e revisada por gente, por enquanto só no domínio |
| Skills do Mac | `src/contracts/comandos.ts`, `src/domain/comandos.ts`, `0038_barra_de_comandos.sql` (`catalogo_comandos`), `src/domain/prompt-sistema.ts:685-686` | O que a galeria **não** é (evitar a confusão de nome) |
| Times de bots | `src/domain/times.ts`, `src/domain/acoes/times.ts` (`times.*`, todas `vivo`), pacote tipo `time` | Galeria de time (vários bots de uma vez) é extensão natural |
| Workspace | ADR-201 (workspace = tenant; RLS dono ou `equipe`), `src/domain/acoes/workspace.ts` | O modelo "do workspace" (fase 2) usaria `visibility = 'equipe'` |
| Registro de ações | `src/domain/acoes/index.ts`, `src/contracts/acoes.ts:24` (`ONDAS`), `docs/paridade.md`, `docs/paridade.piso.json` (`vivo: 90`), skill `acao-no-chat` | A paridade tela × chat da seção "No chat" |
| Cartão de app instalado | ação `paginas.instalar_app` (`src/domain/acoes/apps.ts:73-80`, `parcial`) e `paginas.permitir_app` (`nunca`), `TipoDecisao "app"` em `src/contracts/decisao.ts` | Molde do cartão "Usar este bot" pelo chat |
| RLS | `nod_escopar_tabela` (AGENTS.md), `tests/conformidade/gate-rls.ts:15` (`EXCECOES`) | Toda tabela nova com RLS por pessoa; catálogo global evitado de propósito |

## O que muda

### Visão

1. **Marketplace › Bots** liga a seção. Duas abas: **Bots** (modelos de bot) e **Skills**. Grade de cartões com mascote
   (forma e cor), nome, papel, uma linha do que faz, os apps de que precisa (logos) e a etiqueta "do nod". Busca e
   categorias (Clientes, Time, Agenda, Código e as que vierem).
2. **Página do modelo**: missão, "O que pode / O que não faz sem você", as rotinas sugeridas e os apps. Botão
   **Usar este bot**. Se a pessoa já tem um bot vindo do mesmo modelo, a página diz "Você já usa: Atendente" com o link,
   e o botão vira **Usar de novo** (cria outro, com o nome livre seguinte, como no Duplicar).
3. **Usar este bot**: cria o bot na hora (perfil confirmado, sem passar pela entrevista da criação), abre a conversa dele
   com uma saudação persistida (como a ADR-033, sem gastar turno) que lista o que falta: conectar os apps do modelo
   (o cartão de sempre, `pedir_acesso` com capacidades vazias) e ligar as rotinas (nascem pausadas, cada uma com
   "Ligar").
4. **Página da skill**: o que ela ensina, um exemplo e **Adicionar a um bot** (escolhe o bot). No perfil do bot, uma
   seção **Skills** lista as que ele tem, com **Remover**. A skill entra nas instruções do bot no turno seguinte.
5. **Novo bot** (`web/react/telas/novo-bot.tsx:62-64`) ganha a linha **"Começar de um modelo"**, que abre a galeria.

### Tabelas e migrações (só aditivas, RLS por pessoa)

O **catálogo não vai para o banco**: os modelos e as skills do nod são arquivos `nod-pacote.json` no repositório
(`pacotes/galeria/bots/<nome>/` e `pacotes/galeria/skills/<nome>/`), lidos e validados por `lerPacote` na subida do
servidor, como o Canvas (`pacotes/canvas/nod-pacote.json`). Assim não nasce tabela global (que pediria exceção em
`gate-rls.ts`), o catálogo é revisado no PR e a versão do modelo anda com a do nod.

Migração `0195_galeria_de_bots.sql` (o número é o próximo livre na data; conferir na hora):

1. `ALTER TABLE agentes ADD COLUMN modelo_slug text, ADD COLUMN modelo_versao text, ADD COLUMN modelo_hash text` (nulos;
   CHECK de formato como o `pacote_hash` da 0194). Diz de que modelo o bot veio, para "Você já usa" e para a atualização
   (o gatilho "a versão instalada ainda não é gravada" da ADR-164). `agentes` já tem RLS; nada muda nas policies.
2. Tabela nova `skills_do_bot` com `SELECT nod_escopar_tabela('skills_do_bot')`:
   `id uuid`, `agente_id uuid` (FK `(tenant_id, agente_id)` → `agentes`, `ON DELETE CASCADE`), `slug text`, `versao text`,
   `hash text`, `nome text`, `instrucoes text` (até `TETO_INSTRUCOES`, a cópia do texto do pacote no momento da adição),
   `criado_em`, `removido_em` (remoção suave, para o Desfazer). `UNIQUE (tenant_id, agente_id, slug) WHERE removido_em IS
   NULL`. Teto de skills ativas por bot: 5 (definido aqui, a confirmar).
3. `-- ROLLBACK:` que tira a tabela e as três colunas (a prova de ida e volta é `rollback-ida-e-volta.test.ts`).

### Contratos

- `src/contracts/pacote.ts`: **tipo `skill`** em `TIPOS_PACOTE` com o campo `skill { nome, descricao, instrucoes,
  exemplo? }`; e, no perfil de bot, os campos **opcionais** que faltam para um modelo virar bot de verdade: `forma`,
  `cor`, `categoria` e, por rotina, `cron` e `fuso` (hoje `RotinaPacote.quando` é texto livre, `src/domain/pacote.ts:242`,
  e não vira agenda). Campo novo opcional não muda o `formato: 1` (ADR-164, gatilhos); tipo novo pede a emenda da ADR.
- `src/contracts/galeria.ts` (novo): `ModeloDaGaleria` e `SkillDaGaleria` (o que a tela mostra, sem as instruções
  inteiras), `CategoriaGaleria`.

### Casos de uso no domínio puro

- `src/domain/galeria.ts` (novo, puro): `catalogoDaGaleria(pacotes)` (só pacotes válidos do autor `nod`, ordenados por
  categoria), `buscarNaGaleria(catalogo, termo)` (sem acento, por nome, papel e descrição), `botDoModelo(modelo,
  nomesExistentes)` (perfil limpo pelo `validarBotsNovos` e nome livre por `nomeDaCopia` quando colide),
  `rotinasDoModelo(modelo)` (rotinas pausadas com o `cron`), `podeAdicionarSkill(bot, skills, slug)` (teto, repetida,
  bot do Nod não leva skill), `instrucoesComSkills(descricao, skills)` (o bloco que vai ao prompt, com teto de tamanho).
- `src/domain/roteiro-onboarding.ts`: `MODELOS_DE_BOT` passa a ler os quatro pacotes (uma fonte só). O teste de
  contrato amarra os dois, como `pacote-canvas.test.ts` amarra o Canvas.
- `src/domain/prompt-sistema.ts`: uma seção "Skills deste bot" na parte **estável** do prompt, depois da missão. Muda o
  prompt de referência (`npm run prompt:referencia`, diff revisado no PR).

### Rotas

| Método e caminho | Ação (`Rota.acao`) | O que faz |
| --- | --- | --- |
| `GET /galeria` | (leitura, sem ação) | Catálogo: modelos e skills, com "você já usa" por modelo |
| `GET /galeria/:slug` | (leitura) | Página de um modelo ou skill |
| `POST /galeria/bots/:slug/usar` | `galeria.usar_bot` | Cria o bot do modelo (perfil, rotinas pausadas, saudação com o que falta) |
| `POST /agentes/:id/skills` | `galeria.adicionar_skill` | Soma uma skill da galeria ao bot |
| `DELETE /agentes/:id/skills/:sid` | `galeria.remover_skill` | Tira a skill (suave, com Desfazer) |
| `POST /agentes/:id/skills/:sid/restaurar` | `galeria.restaurar_skill` | O Desfazer |

O `:slug` tem `/` (`nod/atendente`): no path vai como `nod--atendente` ou com o autor em segmento próprio, a decidir no
plano (o roteador recusa id fora de uuid com 404 só nos grupos `id`/`mid`).

### Telas

- `web/react/marketplace/`: a seção Bots deixa de ser `aria-disabled`; arquivos novos `galeria.tsx` (grade e abas),
  `modelo-da-galeria.tsx` (página do modelo) e `skill-da-galeria.tsx`; tipos em `tipos.ts`; o simulador
  (`simulado.ts`) ganha os estados da galeria.
- Perfil do bot: a seção Skills (lista, Remover com Desfazer).
- Novo bot: a linha "Começar de um modelo".
- Só componentes do design system atual (`docs/design-system/componentes.md`), tokens de `web/tokens.css`, alvos de
  toque de 44 px no celular (ADR-094).

### No chat

| Ação (id) | O que faz | Risco | cartaoNoChat | Estado | Em que bot |
| --- | --- | --- | --- | --- | --- |
| `galeria.usar_bot` | Criar um bot a partir de um modelo da galeria | muda | não | vivo | só o Nod, em conversa e criação (pelo `gerir_bots`, tipo `usar_modelo` no lote); nos outros bots, pela ferramenta nova `galeria` |
| `galeria.adicionar_skill` | Somar uma skill da galeria a um bot | muda (vira cartão depois de conteúdo de fora) | não | vivo | todos, em conversa e criação (ferramenta `galeria`) |
| `galeria.remover_skill` | Tirar uma skill de um bot | muda | não | vivo | todos, em conversa e criação |
| `galeria.restaurar_skill` | Desfazer a remoção | muda | não | vivo | todos, em conversa e criação |

Ver a galeria é leitura: a ferramenta `galeria` tem `buscar` (o mesmo `buscarNaGaleria` da tela) e não entra no
registro (não muda nada).

**Como a pessoa pede:**
- "Me cria um bot de atendimento igual ao modelo da galeria."
- "Tem algum bot pronto para acompanhar o time? Usa esse."
- "Adiciona a skill de revisar PR no Revisor." / "Tira essa skill de resumo da Secretária."

**O cartão:** `cartaoNoChat` é declarativo. O cartão que aparece sai do risco × modo: as quatro são `muda` e seguem o
modo do bot. No lote do `gerir_bots`, `galeria.usar_bot` segue o `bots.criar` (sem cartão).
**Risco:** usar um modelo cria um bot sem acesso nenhum e com as rotinas pausadas, como o `bots.criar`: é `muda`. Somar
uma skill muda as instruções do bot, como editar a descrição (`bots.editar`, que vira cartão depois de conteúdo de
fora): `galeria.adicionar_skill` leva `deFora` e vira cartão depois de conteúdo de fora (cerca 3 da ADR-082). Quando
entrar skill de terceiro (fase 2), ela passa a `arriscada`.

- [ ] Dá para fazer pelo chat com qualquer bot: a mesma ação pela tela e pelo chat chega ao mesmo estado, com o
  cartão que o risco e o modo pedem.

## Pede ADR?

Sim. Rascunho:

**ADR-202 — A galeria de bots e skills: modelos curados no repositório, usar cria um bot da pessoa sem conceder nada**
(emenda a ADR-164; usa a ADR-050 e a ADR-135).

1. O catálogo da galeria são pacotes `nod-pacote.json` do autor `nod` no repositório, validados por `lerPacote` na
   subida; não há tabela de catálogo nem loja de terceiros nesta versão.
2. O pacote ganha o tipo `skill` e, no perfil de bot, os campos opcionais `forma`, `cor`, `categoria` e `cron`/`fuso` nas
   rotinas (formato continua 1).
3. Usar um modelo cria um bot da pessoa (cópia, não vínculo): perfil confirmado, sem acessos, rotinas pausadas; o bot
   guarda `modelo_slug`, `modelo_versao` e `modelo_hash`.
4. Skill é texto de instrução copiado para `skills_do_bot` e somado à parte estável do prompt, com teto por bot; não é
   a skill do Claude Code do Mac.
5. Gatilhos: (a) pedido de publicar bots do workspace ou de terceiros → assinatura por autor e revisão antes de
   publicar (o gatilho da ADR-164); (b) a parte estável do prompt crescer mais de 10% por causa das skills → skills sob
   demanda, como o catálogo de apps da ADR-198; (c) mais de 30 modelos → catálogo fora do código.

## Plano de testes

- **Unit** (`tests/unit/domain/galeria.test.ts`): catálogo só com pacotes válidos do autor `nod`; busca sem acento;
  nome livre quando colide e recusa de "Nod"; rotinas pausadas com o `cron`; teto e repetição de skill; bloco das skills
  com teto. `tests/unit/domain/pacote.test.ts`: tipo `skill` e os campos novos aceitos, campo desconhecido segue
  recusado, `NUNCA_VIAJA` segue valendo. Contrato `pacote-galeria.test.ts`: os quatro modelos batem com o que o
  onboarding mostra, com um mutante que prova que divergir quebra. Prompt de referência com um cenário "bot com duas
  skills". Componentes (`tests/unit/**/*.test.tsx`, happy-dom): a grade, a página do modelo, a seção Skills.
- **Integration** (Postgres real, `withRollback`): `tests/integration/paridade-galeria.test.ts` (tela e chat → mesmo
  estado no banco, para as quatro ações); usar modelo cria bot sem concessão e rotinas pausadas; skill de outra pessoa
  não aparece (RLS); remover e restaurar.
- **Conformidade**: `rls.test.ts` cobre `skills_do_bot`; `rollback-ida-e-volta.test.ts` cobre a 0195;
  `paridade.test.ts` com o piso subindo 4 (`docs/paridade.piso.json` 90 → 94) e `npm run paridade`.
- **E2E** (`npm run e2e:fumaca`, catcher, custo zero): uma jornada "usar modelo → conectar app → ligar rotina".
- **Fuzz das ações**: as quatro entram no `fuzz-acoes.test.ts` com semente de dados (como o app de pacote no #497).
- **Navegador**: `qa-pelas-acoes.test.ts` e a skill `qa-ponta-a-ponta` na galeria (os dois caminhos de cada ação).
- **Evidência visual**: prints da galeria, da página do modelo, da seção Skills e da linha do Novo bot em **claro**,
  **escuro** e **390 px** (celular); `node scripts/alvos-44px/rodar.ts claro|escuro` limpo.
- **Vídeo de até 2 min** (definição de pronto): abrir Marketplace › Bots, usar o Atendente, conectar o Gmail, ligar uma
  rotina, adicionar uma skill a outro bot, e o mesmo pedido pelo chat.

## Riscos

- **Escopo errado**: o texto do Notion pode pedir outra coisa (loja de terceiros, cobrança, skills do Claude Code).
  Mitigação: as perguntas abaixo antes de qualquer código.
- **Skill é instrução que entra no prompt**: texto de terceiro seria injeção. Mitigação: só skills do nod nesta versão;
  a de terceiro (fase 2) espera assinatura e revisão (gatilho da ADR-164) e vira `arriscada`.
- **Prompt maior**: cada skill soma na parte estável; o teste de referência falha acima de 10%. Mitigação: teto por
  skill e por bot; gatilho para skills sob demanda.
- **Nome "skill" ambíguo** com o "/" do chat (skills do Mac) e com o item `skill` da memória de time (ADR-172).
  Mitigação: nome na tela a decidir (pergunta 1).
- **Rotina que roda sem acesso**: rotina ativa sem o app conectado falha em toda janela. Mitigação: nascem pausadas.
- **Duas fontes dos modelos** (onboarding e galeria) divergindo. Mitigação: uma fonte só e o teste de contrato.
- **Pacote do bot não tem todos os campos** (forma, cor, cron): exige mexer no formato 1, que é contrato público.
- **Workspace** (ADR-201): o modelo "do time" vira pedido logo; sem desenho agora, alguém faz por fora.

## Perguntas em aberto ao Marlon

1. O que é "skill" neste épico? (a) instrução empacotada que se soma a um bot do nod · (b) skill do Claude Code
   (SKILL.md) instalada no Mac da pessoa · (c) a skill da memória de time (ADR-172) · (d) outra.
2. Quem publica na galeria nesta entrega? (a) só o nod · (b) o nod e o próprio workspace (bots do time) · (c) também
   terceiros, por repositório do GitHub como no ADA-351.
3. Onde ela mora? (a) Marketplace › Bots (hoje "Em breve") · (b) a tela Novo bot · (c) os dois.
4. As rotinas do modelo nascem: (a) pausadas · (b) num cartão para a pessoa escolher · (c) ativas.
5. Preço: (a) tudo grátis agora · (b) já mostrar preço (só dado, ADR-164 §6).
6. As `instrucoes` do pacote de bot: (a) entram somadas à missão (descrição) · (b) ficam numa coluna própria, fora da
   tela de perfil.
7. Bot criado de um modelo que ganha versão nova: (a) não acompanha (é cópia) · (b) avisa e pergunta · (c) atualiza.
8. Quantos modelos e skills na estreia? (a) os 4 do onboarding e 3 skills · (b) mais (quais?).
9. Sem protótipo: (a) seguimos o desenho desta spec sobre a vitrine de apps · (b) espera um desenho no Paper.

## Estimativa grosseira

| Parte | Esforço |
| --- | --- |
| ADR-202 e emenda do formato (tipo `skill`, campos opcionais) com testes do validador | 0,5 dia |
| Pacotes dos 4 modelos, `src/domain/galeria.ts`, onboarding lendo os pacotes | 1 dia |
| Migração 0195, repositório, casos de uso e rotas de usar modelo | 1 dia |
| Skills: tabela, rotas, prompt e referência | 1–1,5 dia |
| Ferramenta `galeria`, `gerir_bots` (usar modelo), registro, paridade e fuzz | 1 dia |
| Telas (galeria, página do modelo, seção Skills, linha do Novo bot) e simulador | 1,5–2 dias |
| QA, prints claro/escuro/390 px e vídeo | 0,5–1 dia |
| **Total** | **6,5 a 8 dias** (só bots, sem skills: 4 a 5 dias) |
