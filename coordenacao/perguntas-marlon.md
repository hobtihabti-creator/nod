# Perguntas ao Marlon

Juntar tudo numa mensagem só. Quando ele responder, anotar a resposta embaixo de cada pergunta e levar a decisão para a
spec do épico.

## Status

1. Você está mexendo em algum dos três (ADA-319, ADA-326, ADA-327) ou em algo que encoste neles?
2. O ADA-318 (Slack) ficou com você? Se ainda está aberto para o freela, o que falta, dado que a ADR-200 escolheu um app
   por bot e sem vínculo de contas, e o Notion pede app por workspace com vínculo?

## ADA-319 · Controles do admin

3. Aprova a seção Ajustes › Segurança? (prints em claro, escuro e 390 px; inclui os chips de domínio e de app, que são
   componentes novos)
4. Domínios: vale mais de um por workspace? A lista barra também o convite por e-mail que o próprio admin manda para
   fora dela? Provedores públicos (`gmail.com`) ficam sempre recusados?
5. Subdomínio (`time.empresa.com.br`) conta como `empresa.com.br`?
6. "Compartilhar bots" trava o quê hoje: bot da equipe, exportar/instalar pacote, quadro compartilhado, ou tudo?
7. No modo "Desligado", nem o dono cria bot. É isso?
8. Membro novo num workspace "Só admins" cria o primeiro bot no onboarding, ou fica sem?
9. A lista de apps vale só para membros ou também para admins? Conector que já estava ligado antes da trava: some da
   tela e é recusado no servidor, mantendo a credencial para quando o admin liberar?
10. Proativas desligadas bloqueiam só os avisos espontâneos (`avisar_pessoa`) ou também as rotinas agendadas?
11. A aprovação do link de convite é do workspace (todo link exige) ou de cada link na hora de criar?

## ADA-326 · Galeria

12. Aprova o rascunho da revisão de instalação e da galeria (a enviar)?
13. "Skill" na galeria é o item `skill` da memória de time (ADR-172) ou um pacote novo de instruções?
14. Quais os 5 itens de exemplo da galeria?

## ADA-327 · Bot em reuniões

15. Aprova o Recall.ai (custo por hora, retenção mínima, mídia apagada)? Quem paga a conta?
16. O resumo que o bot manda depois da reunião conta como mensagem proativa (e o interruptor do ADA-319 o bloqueia)?
17. O Recall.ai entra na lista de apps permitidos do ADA-319?
18. Aprova o cartão de estado e o aviso de gravação (prints a enviar)?
