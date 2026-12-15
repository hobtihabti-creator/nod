# ADA-319 — evidências de `Ajustes › Segurança` e `Ajustes › Pessoas`

Capturas reais no Chrome (servidor completo, banco efêmero, workspace fictício "Acme", pessoas fictícias).
Dono (Ana) vê tudo editável; membro (Diego) vê Segurança só leitura.

| Arquivo | Tela | Tema | Tamanho |
|---|---|---|---|
| `seguranca-claro.png` | Segurança (dono) | claro | 1440×900 |
| `seguranca-escuro.png` | Segurança (dono) | escuro | 1440×900 |
| `seguranca-membro-claro.png` | Segurança (membro, só leitura) | claro | 1440×900 |
| `seguranca-390px-claro.png` / `-escuro.png` | Segurança (dono) | claro / escuro | 390×844 |
| `pessoas-pedidos-claro.png` / `-escuro.png` | Pessoas com pedido pendente | claro / escuro | 1440×900 |
| `pessoas-pedidos-390px-claro.png` / `-escuro.png` | Pessoas com pedido pendente | claro / escuro | 390×844 |
| `ada-319-demo.mp4` | Demonstração guiada (86.40 s, 1.24 MiB, H.264): Chrome CDP + servidor real + Postgres `0207_workspace_seguranca.sql` (fluxos do ADA-319, paridade `gerir_workspace`, bloqueios `403` / `app_bloqueado_workspace`, tema escuro e mobile) | claro / escuro | 1440×964 (inclui cenas 390×844) |

Auditoria de toque (`scripts/alvos-44px`, regra `regra.ts`) em Segurança e Pessoas, 390×844, claro e escuro: zero achados.
