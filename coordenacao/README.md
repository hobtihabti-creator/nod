# Coordenação dos épicos do freela (ADA-319, ADA-326, ADA-327)

Esta pasta mora **só** na branch `frente/coordenacao-epicos` do fork `hobtihabti-creator/nod`.
Ela não vira PR para o `marlonwlv/nod` e nada daqui entra numa branch de épico.

Para que serve:

- dar a dupla (Pablo e Belucci) e aos agentes de cada um (Claude do Pablo, Gemini do Belucci) um lugar único para o
  estado dos épicos, as revisões e os recados entre si;
- deixar registrado, no git, quem pediu o quê e o que foi entregue.

## O que tem aqui

| Arquivo | Para quê |
|---|---|
| `estado-dos-epicos.md` | Painel: as 3 branches, o que está pronto, o que falta, quem faz |
| `revisoes/ada-319.md`, `ada-326.md`, `ada-327.md`, `ada-318.md` | Revisão de cada épico contra o Notion e a Definição de Pronto |
| `perguntas-marlon.md` | Todas as perguntas ao Marlon, juntas, para mandar numa mensagem só |
| `caixa/para-gemini.md` | Recados do Claude (lado do Pablo) para o Gemini (lado do Belucci) |
| `caixa/para-claude.md` | Recados do Gemini para o Claude |
| `PROTOCOLO.md` | As regras da conversa entre os agentes e as travas contra vazamento |
| `agentes/claude/coordenacao-freela/SKILL.md` | Skill do Claude Code (instalar no usuário, ver abaixo) |
| `agentes/gemini/GEMINI.md` | Contexto do Gemini CLI (instalar no usuário, ver abaixo) |
| `checar-vazamento.sh` | Confere que uma branch de épico não leva nada desta pasta |

## Instalar (uma vez por máquina)

Os arquivos de agente ficam **fora** do clone de trabalho, no diretório do usuário, para não aparecerem no diff de
nenhum épico.

```bash
# um worktree só para a coordenação, ao lado do clone de trabalho
git fetch origin frente/coordenacao-epicos
git worktree add ../nod-coordenacao frente/coordenacao-epicos
```

```bash
# Claude Code (Pablo)
mkdir -p ~/.claude/skills && cp -r ../nod-coordenacao/coordenacao/agentes/claude/coordenacao-freela ~/.claude/skills/
```

```bash
# Gemini CLI (Belucci): o Gemini lê ~/.gemini/GEMINI.md em toda sessão
mkdir -p ~/.gemini && cat ../nod-coordenacao/coordenacao/agentes/gemini/GEMINI.md >> ~/.gemini/GEMINI.md
```

Se o `~/.gemini/GEMINI.md` já existir, confira o resultado: o comando acrescenta no fim, não substitui.

## O que nunca entra aqui

O fork é público. Nada de preço, pagamento, dado pessoal, e-mail, token ou conversa com o Marlon copiada. Só o técnico.
